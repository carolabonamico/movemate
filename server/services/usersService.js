const usersDAO = require('@dao/usersDAO');

class UsersService {
  async createUser(userData) {
    if (!userData.username) {
        throw new Error("Username is required");
    }
    return await usersDAO.createUser(userData);
  }

  async getUserById(id) {
    return await usersDAO.getUserById(id);
  }
}

module.exports = new UsersService();