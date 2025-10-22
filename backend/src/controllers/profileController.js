import User from '../models/User.js';
import Education from '../models/Education.js';
import Experience from '../models/Experience.js';
import Skill from '../models/Skill.js';
import Project from '../models/Project.js';
import Certification from '../models/Certification.js';
import { Op } from 'sequelize';
import fs from 'fs';
import path from 'path';

// @desc    Delete user profile
// @route   DELETE /api/profile/me
// @access  Private
export const deleteProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Delete all related records
    await Promise.all([
      Education.destroy({ where: { userId: req.user.id } }),
      Experience.destroy({ where: { userId: req.user.id } }),
      Skill.destroy({ where: { userId: req.user.id } }),
      Project.destroy({ where: { userId: req.user.id } }),
      Certification.destroy({ where: { userId: req.user.id } })
    ]);

    // Delete user
    await user.destroy();
    res.json({ message: 'Profile deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Upload profile photo
// @route   POST /api/profile/photo
// @access  Private
export const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a file' });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      // Delete uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ error: 'User not found' });
    }

    // Delete old photo if exists
    if (user.photoUrl) {
      const oldPhotoPath = path.join(process.cwd(), user.photoUrl);
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath);
      }
    }

    // Update user with new photo URL
    user.photoUrl = req.file.path.replace(/\\/g, '/');
    await user.save();

    res.json({
      message: 'Profile photo uploaded successfully',
      photoUrl: user.photoUrl
    });
  } catch (error) {
    // Delete uploaded file in case of error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get user profile
// @route   GET /api/profile
// @access  Private
export const getProfile = async (req, res) => {
  try {
    const profile = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Education },
        { model: Experience },
        { model: Skill },
        { model: Project },
        { model: Certification }
      ]
    });

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      dateOfBirth,
      gender,
      location,
      preferredLocations,
      willingToRelocate,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      personalWebsite
    } = req.body;

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user fields
    Object.assign(user, {
      firstName,
      lastName,
      dateOfBirth,
      gender,
      location,
      preferredLocations,
      willingToRelocate,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      personalWebsite
    });

    // Calculate new profile completion percentage
    user.calculateProfileCompletion();
    await user.save();

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Add education
// @route   POST /api/profile/education
// @access  Private
export const addEducation = async (req, res) => {
  try {
    const education = await Education.create({
      userId: req.user.id,
      ...req.body
    });

    // Update profile completion
    const user = await User.findByPk(req.user.id);
    user.calculateProfileCompletion();
    await user.save();

    res.status(201).json(education);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Update education
// @route   PUT /api/profile/education/:id
// @access  Private
export const updateEducation = async (req, res) => {
  try {
    const education = await Education.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!education) {
      return res.status(404).json({ error: 'Education record not found' });
    }

    await education.update(req.body);
    res.json(education);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Delete education
// @route   DELETE /api/profile/education/:id
// @access  Private
export const deleteEducation = async (req, res) => {
  try {
    const education = await Education.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!education) {
      return res.status(404).json({ error: 'Education record not found' });
    }

    await education.destroy();
    res.json({ message: 'Education record deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Experience Methods
export const addExperience = async (req, res) => {
  try {
    const experience = await Experience.create({
      userId: req.user.id,
      ...req.body
    });

    // Update profile completion
    const user = await User.findByPk(req.user.id);
    user.calculateProfileCompletion();
    await user.save();

    res.status(201).json(experience);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateExperience = async (req, res) => {
  try {
    const experience = await Experience.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!experience) {
      return res.status(404).json({ error: 'Experience record not found' });
    }

    await experience.update(req.body);
    res.json(experience);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteExperience = async (req, res) => {
  try {
    const experience = await Experience.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!experience) {
      return res.status(404).json({ error: 'Experience record not found' });
    }

    await experience.destroy();
    res.json({ message: 'Experience record deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Skills Methods
export const addSkill = async (req, res) => {
  try {
    // Check if skill already exists
    const existingSkill = await Skill.findOne({
      where: {
        userId: req.user.id,
        name: req.body.name
      }
    });

    if (existingSkill) {
      return res.status(400).json({ error: 'Skill already exists' });
    }

    const skill = await Skill.create({
      userId: req.user.id,
      ...req.body
    });

    // Update profile completion
    const user = await User.findByPk(req.user.id);
    user.calculateProfileCompletion();
    await user.save();

    res.status(201).json(skill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateSkill = async (req, res) => {
  try {
    const skill = await Skill.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    await skill.update(req.body);
    res.json(skill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    await skill.destroy();
    res.json({ message: 'Skill deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateTopSkills = async (req, res) => {
  try {
    const { skillIds } = req.body;

    if (!Array.isArray(skillIds) || skillIds.length > 5) {
      return res.status(400).json({ error: 'Please provide up to 5 skill IDs' });
    }

    // Reset all top skills
    await Skill.update(
      { isTopSkill: false, priority: null },
      { where: { userId: req.user.id } }
    );

    // Set new top skills with priorities
    for (let i = 0; i < skillIds.length; i++) {
      await Skill.update(
        { isTopSkill: true, priority: i + 1 },
        { 
          where: { 
            id: skillIds[i],
            userId: req.user.id
          }
        }
      );
    }

    const topSkills = await Skill.findAll({
      where: {
        userId: req.user.id,
        isTopSkill: true
      },
      order: [['priority', 'ASC']]
    });

    res.json(topSkills);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Projects Methods
export const addProject = async (req, res) => {
  try {
    const project = await Project.create({
      userId: req.user.id,
      ...req.body
    });

    // Update profile completion
    const user = await User.findByPk(req.user.id);
    user.calculateProfileCompletion();
    await user.save();

    res.status(201).json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateProject = async (req, res) => {
  try {
    const project = await Project.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await project.update(req.body);
    res.json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await project.destroy();
    res.json({ message: 'Project deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};