function mapUser(row) {
  if (!row) return null;
  return { id: row.id, email: row.email, displayName: row.display_name, passwordSalt: row.password_salt, passwordHash: row.password_hash, createdAt: new Date(row.created_at).toISOString() };
}
function mapSession(row) {
  if (!row) return null;
  return { tokenHash: row.token_hash, userId: row.user_id, expiresAt: new Date(row.expires_at).getTime() };
}
function mapMemory(row) {
  if (!row) return null;
  return { id: row.id, userId: row.user_id, projectId: row.project_id, key: row.memory_key, content: row.content, metadata: row.metadata ?? {}, importance: Number(row.importance ?? 0.5), confidence: Number(row.confidence ?? 0.8), expiresAt: row.expires_at ? new Date(row.expires_at).toISOString() : null, archived: row.archived === true, reviewedAt: row.reviewed_at ? new Date(row.reviewed_at).toISOString() : null, createdAt: new Date(row.created_at).toISOString(), updatedAt: new Date(row.updated_at).toISOString() };
}

/** PostgreSQL adapter; inject a configured pg Pool-compatible query client. */
export function createPostgresAuthStore(pool) {
  if (!pool || typeof pool.query !== "function") throw new TypeError("A PostgreSQL-compatible pool with query() is required.");
  return {
    async findUserByEmail(email) {
      const r = await pool.query("SELECT id,email,display_name,password_salt,password_hash,created_at FROM users WHERE email=$1 LIMIT 1", [email]);
      return mapUser(r.rows[0]);
    },
    async findUserById(id) {
      const r = await pool.query("SELECT id,email,display_name,password_salt,password_hash,created_at FROM users WHERE id=$1 LIMIT 1", [id]);
      return mapUser(r.rows[0]);
    },
    async createUser(user) {
      try {
        const r = await pool.query("INSERT INTO users (id,email,display_name,password_salt,password_hash,created_at) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,email,display_name,password_salt,password_hash,created_at",
          [user.id,user.email,user.displayName,user.passwordSalt,user.passwordHash,user.createdAt]);
        return mapUser(r.rows[0]);
      } catch (error) {
        if (error?.code === "23505") throw Object.assign(new Error("An account with this email already exists."), { code: "EMAIL_EXISTS", status: 409 });
        throw error;
      }
    },
    async createSession(session) {
      const r = await pool.query("INSERT INTO auth_sessions (token_hash,user_id,expires_at) VALUES ($1,$2,$3) RETURNING token_hash,user_id,expires_at",
        [session.tokenHash,session.userId,new Date(session.expiresAt)]);
      return mapSession(r.rows[0]);
    },
    async findSession(tokenHash) {
      const r = await pool.query("SELECT token_hash,user_id,expires_at FROM auth_sessions WHERE token_hash=$1 LIMIT 1", [tokenHash]);
      return mapSession(r.rows[0]);
    },
    async deleteSession(tokenHash) { await pool.query("DELETE FROM auth_sessions WHERE token_hash=$1", [tokenHash]); },
    async deleteExpiredSessions(now) { await pool.query("DELETE FROM auth_sessions WHERE expires_at <= $1", [new Date(now)]); }
  };
}


/** PostgreSQL-backed, cross-instance fixed-window rate-limit counter. */
export function createPostgresRateLimitStore(pool) {
  if (!pool || typeof pool.query !== "function") throw new TypeError("A PostgreSQL-compatible pool with query() is required.");
  return {
    async consume({ key, limit, windowMs, now = Date.now() }) {
      if (!key || !Number.isSafeInteger(limit) || limit < 1 || !Number.isSafeInteger(windowMs) || windowMs < 1000) {
        throw new TypeError("A key, positive limit and windowMs >= 1000 are required.");
      }
      const windowStart = new Date(Math.floor(now / windowMs) * windowMs);
      const resetAt = new Date(windowStart.getTime() + windowMs);
      const result = await pool.query(
        "INSERT INTO auth_rate_limits (bucket_key,window_start,request_count,expires_at) VALUES ($1,$2,1,$3) ON CONFLICT (bucket_key,window_start) DO UPDATE SET request_count=auth_rate_limits.request_count+1,expires_at=EXCLUDED.expires_at RETURNING request_count,expires_at",
        [key, windowStart, resetAt]
      );
      const row = result.rows[0];
      return { allowed: row.request_count <= limit, remaining: Math.max(0, limit - row.request_count), resetAt: new Date(row.expires_at).getTime() };
    },
    async cleanup(now = Date.now()) {
      const result = await pool.query("DELETE FROM auth_rate_limits WHERE expires_at <= $1", [new Date(now)]);
      return result.rowCount ?? 0;
    }
  };
}

/** Persistent user-scoped memory store. Every read/write is constrained by userId. */
export function createPostgresMemoryStore(pool) {
  if (!pool || typeof pool.query !== "function") throw new TypeError("A PostgreSQL-compatible pool with query() is required.");
  return {
    async save({ id,userId,projectId=null,key,content,metadata={},embedding=null,importance=0.5,confidence=0.8,contentHash=null }) {
      if (!id || !userId || !key || typeof content !== "string") throw new TypeError("id, userId, key and string content are required.");
      if (embedding !== null && (!Array.isArray(embedding) || embedding.length !== 1536 || embedding.some(value=>!Number.isFinite(value)))) throw new TypeError("embedding must contain 1536 finite numbers.");
      const vector = embedding ? "["+embedding.join(",")+"]" : null;
      const r = await pool.query(
        "INSERT INTO project_memory (id,user_id,project_id,memory_key,content,metadata,embedding,embedding_status,embedding_attempts,importance,confidence,content_hash,updated_at) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::vector,$8,0,$9,$10,$11,NOW()) ON CONFLICT (user_id,project_id,memory_key) DO UPDATE SET content=EXCLUDED.content,metadata=EXCLUDED.metadata,importance=EXCLUDED.importance,confidence=EXCLUDED.confidence,embedding=CASE WHEN project_memory.content IS DISTINCT FROM EXCLUDED.content THEN EXCLUDED.embedding ELSE COALESCE(EXCLUDED.embedding,project_memory.embedding) END,embedding_status=CASE WHEN EXCLUDED.embedding IS NOT NULL THEN 'ready' WHEN project_memory.content IS DISTINCT FROM EXCLUDED.content THEN 'pending' WHEN project_memory.embedding IS NOT NULL THEN 'ready' ELSE 'pending' END,embedding_error=NULL,content_hash=EXCLUDED.content_hash,updated_at=NOW() RETURNING id,user_id,project_id,memory_key,content,metadata,created_at,updated_at,embedding_status,embedding_attempts,importance,confidence,expires_at,archived,reviewed_at,(embedding IS NOT NULL) AS has_embedding",
        [id,userId,projectId,key,content,JSON.stringify(metadata),vector,embedding?"ready":"pending",Number.isFinite(importance)?importance:0.5,Number.isFinite(confidence)?confidence:0.8,contentHash]);
      return {...mapMemory(r.rows[0]),hasEmbedding:Boolean(r.rows[0].has_embedding),embeddingStatus:r.rows[0].embedding_status,embeddingAttempts:r.rows[0].embedding_attempts};
    },
    async upsertEmbedding({userId,id,embedding}) {
      if (!userId || !id || !Array.isArray(embedding) || embedding.length!==1536 || embedding.some(value=>!Number.isFinite(value))) throw new TypeError("userId, id and a 1536-number embedding are required.");
      const vector="["+embedding.join(",")+"]";
      const r=await pool.query("UPDATE project_memory SET embedding=$3::vector,embedding_status='ready',embedding_error=NULL,embedding_updated_at=NOW(),embedding_attempts=embedding_attempts+1,updated_at=NOW() WHERE user_id=$1 AND id=$2 RETURNING id",[userId,id,vector]);
      return (r.rowCount??0)>0;
    },
    async listEmbeddingBackfillBatch({limit=25,maxAttempts=5}={}) {
      const safeLimit=Math.max(1,Math.min(100,Number.isInteger(limit)?limit:25));
      const safeAttempts=Math.max(1,Math.min(20,Number.isInteger(maxAttempts)?maxAttempts:5));
      const r=await pool.query("SELECT id,user_id,project_id,memory_key,content,embedding_attempts FROM project_memory WHERE embedding IS NULL AND embedding_status IN ('pending','failed') AND embedding_attempts<$1 ORDER BY created_at ASC LIMIT $2",[safeAttempts,safeLimit]);
      return r.rows.map(row=>({id:row.id,userId:row.user_id,projectId:row.project_id,key:row.memory_key,content:row.content,embeddingAttempts:row.embedding_attempts}));
    },
    async markEmbeddingFailed({userId,id,error}) {
      const safeError=String(error??"Embedding failed").slice(0,500);
      const r=await pool.query("UPDATE project_memory SET embedding_status='failed',embedding_error=$3,embedding_attempts=embedding_attempts+1,updated_at=NOW() WHERE user_id=$1 AND id=$2 AND embedding IS NULL RETURNING id",[userId,id,safeError]);
      return (r.rowCount??0)>0;
    },
    async getEmbeddingStats() {
      const r=await pool.query("SELECT COUNT(*)::int AS total,COUNT(*) FILTER (WHERE embedding_status='ready')::int AS ready,COUNT(*) FILTER (WHERE embedding_status='pending')::int AS pending,COUNT(*) FILTER (WHERE embedding_status='failed')::int AS failed,COUNT(*) FILTER (WHERE embedding IS NULL AND embedding_attempts>=5)::int AS exhausted FROM project_memory");
      return r.rows[0]??{total:0,ready:0,pending:0,failed:0,exhausted:0};
    },
    async findDuplicate({userId,projectId=null,contentHash,excludeId=null,excludeKey=null}) { const r=await pool.query("SELECT id,memory_key FROM project_memory WHERE user_id=$1 AND project_id IS NOT DISTINCT FROM $2 AND content_hash=$3 AND id IS DISTINCT FROM $4 AND memory_key IS DISTINCT FROM $5 AND archived=FALSE AND (expires_at IS NULL OR expires_at>NOW()) LIMIT 1",[userId,projectId,contentHash,excludeId,excludeKey]); return r.rows[0]??null; },
    async updateGovernance({userId,id,importance,confidence,expiresAt,archived,reviewed=true}) { const r=await pool.query("WITH changed AS (UPDATE project_memory SET importance=COALESCE($3,importance),confidence=COALESCE($4,confidence),expires_at=CASE WHEN $5::boolean THEN $6::timestamptz ELSE expires_at END,archived=COALESCE($7,archived),reviewed_at=CASE WHEN $8 THEN NOW() ELSE reviewed_at END,updated_at=NOW() WHERE user_id=$1 AND id=$2 RETURNING id,user_id,project_id,memory_key,content,metadata,created_at,updated_at,importance,confidence,expires_at,archived,reviewed_at), logged AS (INSERT INTO memory_audit (user_id,memory_id,action,details) SELECT user_id,id,'governance_updated',jsonb_build_object('importance',importance,'confidence',confidence,'archived',archived,'expiresAt',expires_at) FROM changed RETURNING memory_id) SELECT changed.* FROM changed JOIN logged ON logged.memory_id=changed.id",[userId,id,importance??null,confidence??null,expiresAt!==undefined,expiresAt??null,archived??null,reviewed]); return mapMemory(r.rows[0]); },
    async searchSemantic({userId,projectId=null,embedding,limit=5,minSimilarity=0.2}) {
      if(!userId || !Array.isArray(embedding) || embedding.length!==1536 || embedding.some(value=>!Number.isFinite(value))) throw new TypeError("userId and a 1536-number embedding are required.");
      const safeLimit=Math.max(1,Math.min(20,Number.isInteger(limit)?limit:5));
      const threshold=Math.max(-1,Math.min(1,Number.isFinite(minSimilarity)?minSimilarity:0.2));
      const vector="["+embedding.join(",")+"]";
      const r=await pool.query("SELECT id,user_id,project_id,memory_key,content,metadata,created_at,updated_at,importance,confidence,expires_at,archived,reviewed_at,1-(embedding <=> $3::vector) AS similarity FROM project_memory WHERE user_id=$1 AND project_id IS NOT DISTINCT FROM $2 AND embedding IS NOT NULL AND archived=FALSE AND (expires_at IS NULL OR expires_at>NOW()) AND 1-(embedding <=> $3::vector)>=$4 ORDER BY (1-(embedding <=> $3::vector))*0.7 + importance*0.2 + confidence*0.1 DESC,updated_at DESC LIMIT $5",[userId,projectId,vector,threshold,safeLimit]);
      return r.rows.map(row=>({...mapMemory(row),similarity:Number(row.similarity)||0,hasEmbedding:true}));
    },
    async search({ userId,projectId=null,query,limit=20 }) {
      if (!userId || typeof query !== "string" || !query.trim()) throw new TypeError("userId and a non-empty query are required.");
      const safeLimit = Math.max(1,Math.min(50,Number.isInteger(limit)?limit:20));
      const r = await pool.query(
        "SELECT id,user_id,project_id,memory_key,content,metadata,created_at,updated_at,importance,confidence,expires_at,archived,reviewed_at,ts_rank(to_tsvector('simple',memory_key || ' ' || content),plainto_tsquery('simple',$3)) AS relevance FROM project_memory WHERE user_id=$1 AND project_id IS NOT DISTINCT FROM $2 AND archived=FALSE AND (expires_at IS NULL OR expires_at>NOW()) AND to_tsvector('simple',memory_key || ' ' || content) @@ plainto_tsquery('simple',$3) ORDER BY (relevance*0.7 + importance*0.2 + confidence*0.1) DESC,updated_at DESC LIMIT $4",
        [userId,projectId,query.trim(),safeLimit]);
      return r.rows.map(row=>({...mapMemory(row),relevance:Number(row.relevance)||0}));
    },
    async get({ userId,projectId=null,key }) {
      const r = await pool.query("SELECT id,user_id,project_id,memory_key,content,metadata,created_at,updated_at,importance,confidence,expires_at,archived,reviewed_at FROM project_memory WHERE user_id=$1 AND project_id IS NOT DISTINCT FROM $2 AND memory_key=$3 LIMIT 1", [userId,projectId,key]);
      return mapMemory(r.rows[0]);
    },
    async list({ userId,projectId=null,limit=50 }={}) {
      if (!userId) throw new TypeError("userId is required.");
      const safeLimit = Math.max(1,Math.min(100,Number.isInteger(limit)?limit:50));
      const r = await pool.query("SELECT id,user_id,project_id,memory_key,content,metadata,created_at,updated_at,importance,confidence,expires_at,archived,reviewed_at FROM project_memory WHERE user_id=$1 AND project_id IS NOT DISTINCT FROM $2 ORDER BY archived ASC,updated_at DESC LIMIT $3", [userId,projectId,safeLimit]);
      return r.rows.map(mapMemory);
    },
    async delete({ userId,id }) {
      if (!userId || !id) throw new TypeError("userId and id are required.");
      const r = await pool.query("DELETE FROM project_memory WHERE user_id=$1 AND id=$2 RETURNING id", [userId,id]);
      return r.rowCount > 0;
    }
  };
}


function mapConversation(row) {
  if (!row) return null;
  return { id: row.id, userId: row.user_id, title: row.title, jailbreakActive: row.jailbreak_active, createdAt: new Date(row.created_at).toISOString(), updatedAt: new Date(row.updated_at).toISOString() };
}
function mapConversationMessage(row) {
  if (!row) return null;
  return { id: row.id, conversationId: row.conversation_id, userId: row.user_id, role: row.role, content: row.content, createdAt: new Date(row.created_at).toISOString() };
}

/** Durable conversation store. Every query is scoped to the authenticated owner. */
export function createPostgresConversationStore(pool) {
  if (!pool || typeof pool.query !== "function") throw new TypeError("A PostgreSQL-compatible pool with query() is required.");
  return {
    async create({ id, userId, title, jailbreakActive = false }) {
      const normalizedTitle = String(title ?? "").trim();
      if (!id || !userId || !normalizedTitle || normalizedTitle.length > 200) throw new TypeError("id, userId and a title of 1-200 characters are required.");
      const result = await pool.query(
        "INSERT INTO conversations (id,user_id,title,jailbreak_active) VALUES ($1,$2,$3,$4) RETURNING id,user_id,title,jailbreak_active,created_at,updated_at",
        [id,userId,normalizedTitle,jailbreakActive === true]
      );
      return mapConversation(result.rows[0]);
    },
    async list({ userId, limit = 50 } = {}) {
      if (!userId) throw new TypeError("userId is required.");
      const safeLimit = Math.max(1, Math.min(100, Number.isInteger(limit) ? limit : 50));
      const result = await pool.query(
        "SELECT id,user_id,title,jailbreak_active,created_at,updated_at FROM conversations WHERE user_id=$1 ORDER BY updated_at DESC LIMIT $2",
        [userId,safeLimit]
      );
      return result.rows.map(mapConversation);
    },
    async get({ userId, id, messageLimit = 100 }) {
      if (!userId || !id) throw new TypeError("userId and id are required.");
      const conversationResult = await pool.query(
        "SELECT id,user_id,title,jailbreak_active,created_at,updated_at FROM conversations WHERE user_id=$1 AND id=$2 LIMIT 1",
        [userId,id]
      );
      const conversation = mapConversation(conversationResult.rows[0]);
      if (!conversation) return null;
      const safeLimit = Math.max(1, Math.min(200, Number.isInteger(messageLimit) ? messageLimit : 100));
      const messagesResult = await pool.query(
        "SELECT id,conversation_id,user_id,role,content,created_at FROM conversation_messages WHERE user_id=$1 AND conversation_id=$2 ORDER BY created_at ASC,id ASC LIMIT $3",
        [userId,id,safeLimit]
      );
      return { ...conversation, messages: messagesResult.rows.map(mapConversationMessage) };
    },
    async appendMessage({ id, conversationId, userId, role, content }) {
      if (!id || !conversationId || !userId || !["user","assistant"].includes(role) || typeof content !== "string" || !content.trim() || content.length > 20_000) {
        throw new TypeError("A valid message ID, owner, conversation, role and 1-20,000 character content are required.");
      }
      const result = await pool.query(
        "WITH owned AS (UPDATE conversations SET updated_at=NOW() WHERE id=$1 AND user_id=$2 RETURNING id) INSERT INTO conversation_messages (id,conversation_id,user_id,role,content) SELECT $3,id,$2,$4,$5 FROM owned RETURNING id,conversation_id,user_id,role,content,created_at",
        [conversationId,userId,id,role,content]
      );
      if (!result.rows[0]) return null;
      return mapConversationMessage(result.rows[0]);
    },
    async setJailbreakActive({ userId, id, active }) {
      if (!userId || !id || typeof active !== "boolean") throw new TypeError("userId, id and boolean active are required.");
      const result = await pool.query(
        "UPDATE conversations SET jailbreak_active=$3,updated_at=NOW() WHERE user_id=$1 AND id=$2 RETURNING id,user_id,title,jailbreak_active,created_at,updated_at",
        [userId,id,active]
      );
      return mapConversation(result.rows[0]);
    },
    async delete({ userId, id }) {
      if (!userId || !id) throw new TypeError("userId and id are required.");
      const result = await pool.query("DELETE FROM conversations WHERE user_id=$1 AND id=$2 RETURNING id", [userId,id]);
      return (result.rowCount ?? 0) > 0;
    }
  };
}
