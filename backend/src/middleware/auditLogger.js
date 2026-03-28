const { AuditLog } = require('../models');

const auditLogger = (action, entityType, getEntityId = null) => {
  return async (req, res, next) => {
    // Store original json method
    const originalJson = res.json.bind(res);
    let responseData = null;
    let responseSent = false;
    
    // Override res.json to capture response data
    res.json = function(data) {
      responseData = data;
      responseSent = true;
      return originalJson(data);
    };
    
    // Listen for response finish event
    res.on('finish', async () => {
      // Only log successful requests (2xx status codes) and if response was sent
      if (!responseSent || !req.user || res.statusCode < 200 || res.statusCode >= 300) {
        return;
      }
      
      try {
        const entityId = getEntityId ? getEntityId(req, responseData) : (req.params.id || null);
        
        // Build meaningful details
        const details = {
          method: req.method,
          path: req.path,
          body: sanitizeBody(req.body),
          params: req.params,
          query: req.query,
          response: responseData ? {
            id: responseData.id,
            message: responseData.message,
            receipt_number: responseData.receipt_number || null
          } : null
        };
        
        await AuditLog.create({
          user_id: req.user.id,
          action: action,
          entity_type: entityType,
          entity_id: entityId,
          details: JSON.stringify(details),
          ip_address: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress || 'unknown',
          user_agent: req.headers['user-agent'] || null
        });
        
        console.log(`Audit log created: ${action} on ${entityType} by ${req.user.username || req.user.id}`);
      } catch (error) {
        console.error('Audit log error:', error.message);
      }
    });
    
    next();
  };
};

// Helper to sanitize sensitive data from body
const sanitizeBody = (body) => {
  if (!body) return null;
  const sanitized = { ...body };
  // Remove sensitive fields
  delete sanitized.password;
  delete sanitized.token;
  return sanitized;
};

// Manual audit log function for use in controllers (if needed)
const logAudit = async (userId, action, entityType, entityId, details, req = null) => {
  try {
    await AuditLog.create({
      user_id: userId,
      action: action,
      entity_type: entityType,
      entity_id: entityId,
      details: JSON.stringify(details),
      ip_address: req?.ip || req?.headers?.['x-forwarded-for'] || 'unknown',
      user_agent: req?.headers?.['user-agent'] || null
    });
    console.log(`Manual audit log: ${action} on ${entityType}`);
  } catch (error) {
    console.error('Manual audit log error:', error.message);
  }
};

module.exports = { auditLogger, logAudit };