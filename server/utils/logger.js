import { execute } from '../db/database.js';

export function logActivity({ adminId = null, adminUsername = 'system', action, entityType = null, entityId = null, details = '', ipAddress = '' }) {
  try {
    execute(
      `INSERT INTO activity_logs (admin_id, admin_username, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [adminId, adminUsername, action, entityType, entityId ? String(entityId) : null, details, ipAddress]
    );
  } catch (err) {
    console.error('Failed to log activity:', err.message);
  }
}
