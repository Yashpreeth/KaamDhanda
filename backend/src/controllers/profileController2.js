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