const { AuditLog } = require('../models');

const auditLogger = (action, entityType, getEntityId = null) => {
  return async (req, res, next) => {
    // Store original json method
    const originalJson = res.json;
    
    res.json = function(data) {
      // Restore original method
      res.json = originalJson;
      
      // Log after response is sent
      res.on('finish', async () => {
        try {
          if (req.user && res.statusCode < 400) {
            const entityId = getEntityId ? getEntityId(req, data) : (req.params.id || null);
            
            await AuditLog.create({
              user_id: req.user.id,
              action: action,
              entity_type: entityType,
              entity_id: entityId,
              details: JSON.stringify({
                body: req.body,
                params: req.params,
                query: req.query
              }),
              ip_address: req.ip || req.connection.remoteAddress,
              user_agent: req.headers['user-agent']
            });
          }
        } catch (error) {
          console.error('Audit log error:', error);
        }
      });
      
      originalJson.call(this, data);
    };
    
    next();
  };
};

module.exports = { auditLogger };