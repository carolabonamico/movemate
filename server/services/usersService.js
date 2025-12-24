const usersDAO = require('@dao/usersDAO');

class UsersService {
  async createUser(userData) {
    const { username, name, surname } = userData;

    if (!username || typeof username !== 'string' || username.trim() === '') {
        throw new Error("Username is required");
    }
    const cleanUsername = username.trim();

    if (cleanUsername.length < 3) throw new Error("Username must be at least 3 characters long");
    if (cleanUsername.length > 20) throw new Error("Username cannot exceed 20 characters");

    if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
        throw new Error("Username can only contain letters, numbers and underscores");
    }

    if (!name || typeof name !== 'string' || name.trim() === '') {
        throw new Error("Name is required");
    }

    if (!surname || typeof surname !== 'string' || surname.trim() === '') {
        throw new Error("Surname is required");
    }

    return await usersDAO.createUser({ 
        username: cleanUsername,
        name: name.trim(),
        surname: surname.trim()
    });
  }

  async getUserById(id) {
    return await usersDAO.getUserById(id);
  }
}

module.exports = new UsersService();