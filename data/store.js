// In-memory data store (variables instead of a database)
const users = [];
const posts = [];

let userIdCounter = 1;
let postIdCounter = 1;

module.exports = { users, posts, userIdCounter, postIdCounter };
