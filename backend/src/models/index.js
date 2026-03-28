const { DataTypes } = require('sequelize');

// ==========================================
// MODEL FACTORY FUNCTIONS
// ==========================================
// Each model is a factory function that takes (sequelize, DataTypes)
// This allows us to initialize models with different database connections

const User = require('./User');
const Inventory = require('./Inventory');
const Transaction = require('./Transaction');
const BlogPost = require('./BlogPost');
const BlogCategory = require('./BlogCategory');
const CompanyInfo = require('./CompanyInfo');
const ContactMessage = require('./ContactMessage');
const Conversation = require('./Conversation');
const JobOpening = require('./JobOpening');
const AuditLog = require('./AuditLog');
const Location = require('./Location');
const JobApplication = require('./JobApplication');
const Service = require('./Service');
const Testimonial = require('./Testimonial');
const HistoricalSales = require('./HistoricalSales');

// ==========================================
// INITIALIZE MODELS WITH A SPECIFIC SEQUELIZE INSTANCE
// ==========================================
const initializeModels = (sequelize) => {
  const models = {
    User: User(sequelize, DataTypes),
    Inventory: Inventory(sequelize, DataTypes),
    Transaction: Transaction(sequelize, DataTypes),
    BlogPost: BlogPost(sequelize, DataTypes),
    BlogCategory: BlogCategory(sequelize, DataTypes),
    CompanyInfo: CompanyInfo(sequelize, DataTypes),
    ContactMessage: ContactMessage(sequelize, DataTypes),
    Conversation: Conversation(sequelize, DataTypes),
    JobOpening: JobOpening(sequelize, DataTypes),
    AuditLog: AuditLog(sequelize, DataTypes),
    Location: Location(sequelize, DataTypes),
    JobApplication: JobApplication(sequelize, DataTypes),
    Service: Service(sequelize, DataTypes),
    Testimonial: Testimonial(sequelize, DataTypes),
    HistoricalSales: HistoricalSales(sequelize, DataTypes)
  };

  // ==========================================
  // DEFINE ASSOCIATIONS
  // ==========================================
  const { 
    User: UserModel, 
    Inventory: InventoryModel, 
    Transaction: TransactionModel,
    AuditLog: AuditLogModel,
    Conversation: ConversationModel,
    BlogPost: BlogPostModel,
    BlogCategory: BlogCategoryModel,
    JobApplication: JobApplicationModel,
    JobOpening: JobOpeningModel,
    HistoricalSales: HistoricalSalesModel
  } = models;

  // Transaction associations
  TransactionModel.belongsTo(InventoryModel, { foreignKey: 'inventory_id', as: 'Inventory' });
  InventoryModel.hasMany(TransactionModel, { foreignKey: 'inventory_id' });

  TransactionModel.belongsTo(UserModel, { foreignKey: 'user_id', as: 'User' });
  UserModel.hasMany(TransactionModel, { foreignKey: 'user_id' });

  // AuditLog associations
  AuditLogModel.belongsTo(UserModel, { foreignKey: 'user_id', as: 'User' });
  UserModel.hasMany(AuditLogModel, { foreignKey: 'user_id' });

  // Conversation associations
  ConversationModel.belongsTo(UserModel, { as: 'Sender', foreignKey: 'sender_id' });
  ConversationModel.belongsTo(UserModel, { as: 'Receiver', foreignKey: 'receiver_id' });

  // Blog associations
  BlogPostModel.belongsTo(BlogCategoryModel, { foreignKey: 'category_id', as: 'Category' });
  BlogCategoryModel.hasMany(BlogPostModel, { foreignKey: 'category_id' });

  BlogPostModel.belongsTo(UserModel, { foreignKey: 'author_id', as: 'author' });
  UserModel.hasMany(BlogPostModel, { foreignKey: 'author_id' });

  // Job associations
  JobApplicationModel.belongsTo(JobOpeningModel, { foreignKey: 'job_id', as: 'Job' });
  JobOpeningModel.hasMany(JobApplicationModel, { foreignKey: 'job_id' });

  JobApplicationModel.belongsTo(UserModel, { foreignKey: 'reviewed_by', as: 'Reviewer' });
  UserModel.hasMany(JobApplicationModel, { foreignKey: 'reviewed_by' });

  // HistoricalSales associations
  HistoricalSalesModel.belongsTo(InventoryModel, { foreignKey: 'product_id', targetKey: 'sku', as: 'Inventory' });
  InventoryModel.hasMany(HistoricalSalesModel, { foreignKey: 'product_id', sourceKey: 'sku' });

  // Run model-specific associations if defined
  Object.keys(models).forEach(modelName => {
    if (models[modelName].associate) {
      models[modelName].associate(models);
    }
  });

  return models;
};

// ==========================================
// BACKWARD COMPATIBILITY
// ==========================================
// For non-multi-tenant usage (direct imports), use default database
let defaultModels = null;

const getDefaultModels = () => {
  if (!defaultModels) {
    const { defaultSequelize } = require('../config/database');
    if (!defaultSequelize) {
      throw new Error('Default database not initialized yet');
    }
    defaultModels = initializeModels(defaultSequelize);
  }
  return defaultModels;
};

// Export factory function and backward-compatible getters
module.exports = {
  initializeModels,
  getDefaultModels,
  
  // Getter properties for backward compatibility
  // These will work after database is initialized
  get User() { return getDefaultModels().User; },
  get Inventory() { return getDefaultModels().Inventory; },
  get Transaction() { return getDefaultModels().Transaction; },
  get BlogPost() { return getDefaultModels().BlogPost; },
  get BlogCategory() { return getDefaultModels().BlogCategory; },
  get CompanyInfo() { return getDefaultModels().CompanyInfo; },
  get ContactMessage() { return getDefaultModels().ContactMessage; },
  get Conversation() { return getDefaultModels().Conversation; },
  get JobOpening() { return getDefaultModels().JobOpening; },
  get AuditLog() { return getDefaultModels().AuditLog; },
  get Location() { return getDefaultModels().Location; },
  get JobApplication() { return getDefaultModels().JobApplication; },
  get Service() { return getDefaultModels().Service; },
  get Testimonial() { return getDefaultModels().Testimonial; },
  get HistoricalSales() { return getDefaultModels().HistoricalSales; }
};