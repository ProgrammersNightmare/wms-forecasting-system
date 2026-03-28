const { CompanyInfo } = require('../models');

// Get company info (public)
exports.getCompanyInfo = async (req, res) => {
  try {
    let info = await CompanyInfo.findOne({
      order: [['id', 'DESC']]
    });

    // If no company info exists, create default
    if (!info) {
      info = await CompanyInfo.create({
        company_name: 'WMS Warehouse System',
        tagline: 'Efficient Inventory Management Solutions'
      });
    }

    res.json(info);
  } catch (error) {
    console.error('Get company info error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update company info (Admin/Manager only)
exports.updateCompanyInfo = async (req, res) => {
  try {
    const {
      company_name,
      tagline,
      logo,
      about_history,
      about_mission,
      about_vision,
      about_values,
      about_team,
      contact_address,
      contact_city,
      contact_country,
      contact_phone,
      contact_email,
      contact_map_url,
      social_facebook,
      social_twitter,
      social_linkedin,
      social_instagram,
      meta_title,
      meta_description
    } = req.body;

    let info = await CompanyInfo.findOne({ order: [['id', 'DESC']] });

    const updateData = {
      company_name,
      tagline,
      logo,
      about_history,
      about_mission,
      about_vision,
      about_values,
      about_team: typeof about_team === 'object' ? JSON.stringify(about_team) : about_team,
      contact_address,
      contact_city,
      contact_country,
      contact_phone,
      contact_email,
      contact_map_url,
      social_facebook,
      social_twitter,
      social_linkedin,
      social_instagram,
      meta_title,
      meta_description,
      last_updated_by: req.user.id
    };

    if (info) {
      await info.update(updateData);
    } else {
      info = await CompanyInfo.create(updateData);
    }

    res.json({ message: 'Company info updated successfully', info });
  } catch (error) {
    console.error('Update company info error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get team members (parsed from about_team JSON)
exports.getTeamMembers = async (req, res) => {
  try {
    const info = await CompanyInfo.findOne({
      attributes: ['about_team']
    });

    let team = [];
    if (info && info.about_team) {
      try {
        team = JSON.parse(info.about_team);
      } catch (e) {
        team = [];
      }
    }

    res.json(team);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};