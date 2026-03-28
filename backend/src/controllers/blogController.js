const { Op } = require('sequelize');
const { BlogPost, BlogCategory, User } = require('../models');  // FIXED: Import directly

// Get all blog posts (public)
exports.getAllPosts = async (req, res) => {
  try {
    // FIXED: Removed const { BlogPost, BlogCategory, User } = req.db;
    const { category, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {
      status: 'published',
      is_public: true
    };

    if (category) {
      whereClause['$Category.slug$'] = category;
    }

    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { excerpt: { [Op.like]: `%${search}%` } },
        { content: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows: posts } = await BlogPost.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: BlogCategory,
          as: 'Category',  // FIXED: Match alias
          attributes: ['id', 'name', 'slug']
        },
        {
          model: User,
          as: 'author',  // Need to add this association in models/index.js
          attributes: ['id', 'username', 'email']
        }
      ],
      order: [['published_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      posts,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get blog posts error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single blog post by slug (public)
exports.getPostBySlug = async (req, res) => {
  try {
    // FIXED: Removed const { BlogPost, BlogCategory, User } = req.db;
    const { slug } = req.params;

    const post = await BlogPost.findOne({
      where: {
        slug,
        status: 'published',
        is_public: true
      },
      include: [
        {
          model: BlogCategory,
          as: 'Category',  // FIXED: Match alias
          attributes: ['id', 'name', 'slug']
        },
        {
          model: User,
          as: 'author',  // Need to add this association
          attributes: ['id', 'username', 'email']
        }
      ]
    });

    if (!post) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    // Increment view count
    await post.increment('view_count');

    res.json(post);
  } catch (error) {
    console.error('Get blog post error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all posts for admin (including drafts)
exports.getAllPostsAdmin = async (req, res) => {
  try {
    // FIXED: Removed const { BlogPost, BlogCategory, User } = req.db;
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) whereClause.status = status;

    // ContentCreators can only see their own posts
    if (req.user.role === 'ContentCreator') {
      whereClause.author_id = req.user.id;
    }

    const { count, rows: posts } = await BlogPost.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: BlogCategory,
          as: 'Category',  // FIXED: Match alias
          attributes: ['id', 'name', 'slug']
        },
        {
          model: User,
          as: 'author',  // Need to add this association
          attributes: ['id', 'username', 'email']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      posts,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get admin blog posts error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create blog post
exports.createPost = async (req, res) => {
  try {
    // FIXED: Removed const { BlogPost } = req.db;
    const {
      title,
      slug,
      excerpt,
      content,
      featured_image,
      category_id,
      is_public,
      meta_title,
      meta_description,
      status
    } = req.body;

    // Validation
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (!slug || !slug.trim()) {
      return res.status(400).json({ message: 'Slug is required' });
    }
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Content is required' });
    }

    // Check if slug exists
    const existing = await BlogPost.findOne({ where: { slug } });
    if (existing) {
      return res.status(400).json({ message: 'Slug already exists' });
    }

    // Build create data
    const createData = {
      title: title.trim(),
      slug: slug.trim(),
      excerpt: excerpt ? excerpt.trim() : '',
      content: content.trim(),
      featured_image: featured_image ? featured_image.trim() : null,
      author_id: req.user.id,
      category_id: category_id && category_id !== '' ? parseInt(category_id) : null,
      status: status === 'published' ? 'published' : 'draft',
      is_public: is_public !== undefined ? is_public : true,
      meta_title: meta_title ? meta_title.trim() : '',
      meta_description: meta_description ? meta_description.trim() : ''
    };

    // Set published_at if publishing
    if (createData.status === 'published') {
      createData.published_at = new Date();
    }

    const post = await BlogPost.create(createData);

    res.status(201).json({ 
      message: createData.status === 'published' ? 'Blog post published successfully' : 'Draft saved successfully', 
      post 
    });
  } catch (error) {
    console.error('Create blog post error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message,
      details: error.errors ? error.errors.map(e => e.message) : null
    });
  }
};

// Update blog post
exports.updatePost = async (req, res) => {
  try {
    // FIXED: Removed const { BlogPost } = req.db;
    const { id } = req.params;
    const post = await BlogPost.findByPk(id);

    if (!post) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    // ContentCreators can only edit their own posts
    if (req.user.role === 'ContentCreator' && post.author_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own posts' });
    }

    const updateData = { ...req.body };

    // Handle category_id - allow null/empty
    if (updateData.category_id === '' || updateData.category_id === undefined) {
      updateData.category_id = null;
    } else if (updateData.category_id) {
      updateData.category_id = parseInt(updateData.category_id);
    }

    // If publishing for the first time
    if (updateData.status === 'published' && post.status !== 'published') {
      updateData.published_at = new Date();
    }

    // If reverting to draft, clear published_at
    if (updateData.status === 'draft' && post.status === 'published') {
      updateData.published_at = null;
    }

    await post.update(updateData);

    res.json({ message: 'Blog post updated successfully', post });
  } catch (error) {
    console.error('Update blog post error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message,
      details: error.errors ? error.errors.map(e => e.message) : null
    });
  }
};

// Delete blog post
exports.deletePost = async (req, res) => {
  try {
    // FIXED: Removed const { BlogPost } = req.db;
    const { id } = req.params;
    const post = await BlogPost.findByPk(id);

    if (!post) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    // ContentCreators can only delete their own posts
    if (req.user.role === 'ContentCreator' && post.author_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own posts' });
    }

    await post.destroy();
    res.json({ message: 'Blog post deleted successfully' });
  } catch (error) {
    console.error('Delete blog post error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Blog Categories
exports.getCategories = async (req, res) => {
  try {
    // FIXED: Removed const { BlogCategory } = req.db;
    
    const categories = await BlogCategory.findAll({
      where: { is_active: true },
      order: [['name', 'ASC']]
    });
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    // FIXED: Removed const { BlogCategory } = req.db;
    const { name, slug, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!slug || !slug.trim()) {
      return res.status(400).json({ message: 'Slug is required' });
    }

    const existing = await BlogCategory.findOne({ where: { slug } });
    if (existing) {
      return res.status(400).json({ message: 'Slug already exists' });
    }

    const category = await BlogCategory.create({ 
      name: name.trim(), 
      slug: slug.trim(), 
      description: description ? description.trim() : '' 
    });
    res.status(201).json(category);
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    // FIXED: Removed const { BlogCategory } = req.db;
    const { id } = req.params;
    const category = await BlogCategory.findByPk(id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    await category.update(req.body);
    res.json(category);
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    // FIXED: Removed const { BlogCategory } = req.db;
    const { id } = req.params;
    const category = await BlogCategory.findByPk(id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Soft delete by setting inactive
    await category.update({ is_active: false });
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};