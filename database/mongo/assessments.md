# assessments collection

Fields:
- _id: ObjectId
- userId: ObjectId (ref `users`)
- type: String (e.g., "aptitude", "technical")
- answers: Array
- score: Number
- createdAt: Date
