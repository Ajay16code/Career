# users collection

Fields:
- _id: ObjectId
- name: String
- email: String (unique)
- passwordHash: String
- createdAt: Date
- lastLogin: Date

Indexes: email (unique)
