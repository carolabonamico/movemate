const usersService = require('@services/usersService');

const createUser = async (req, res) => {
  try {
    const user = await usersService.createUser(req.body);
    res.status(201).json(user);
  } catch (error) {
    if (error.message === 'Username already taken') {
        res.status(409).json({ error: error.message });
    } 
    else if (
        error.message.includes('required') ||
        error.message.includes('characters') ||
        error.message.includes('contain')
    ) {
        res.status(400).json({ error: error.message });
    } 
    else {
        res.status(500).json({ error: error.message });
    }
  }
};

const getUser = async (req, res) => {
  try {
    const id = Number.parseInt(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    const user = await usersService.getUserById(id);
    
    if (user) {
        res.json(user);
    } else {
        res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createUser,
  getUser
};