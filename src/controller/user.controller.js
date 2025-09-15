
import { prisma } from "../config/db.js";

// ✅ Create User
export const createUser = async (req, res) => {
  try {
    const { name, email, age } = req.body;

    if (!name || !email || age === undefined) {
      return res
        .status(400)
        .json({ message: "name, email and age are required" });
    }

    if (Number(age) <= 0) {
      return res.status(400).json({ message: "age must be greater than 0" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const user = await prisma.user.create({
      data: { name, email, age: Number(age) },
    });

    return res.status(201).json({ message: "User created successfully", user });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

// ✅ Get All Users (filters, pagination, sorting)
export const getUsers = async (req, res) => {
  try {
    const { age, name, page = 1, limit = 10, sort } = req.query;

    const where = {};
    if (age) where.age = Number(age);
    if (name) where.name = { contains: String(name), mode: "insensitive" };

    const skip = (Number(page) - 1) * Number(limit);

    let orderBy = { id: "asc" }; // default sort
    if (sort && ["name", "age"].includes(sort)) {
      orderBy = { [sort]: "asc" };
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take: Number(limit), orderBy }),
      prisma.user.count({ where }),
    ]);

    return res.json({ total, page: Number(page), limit: Number(limit), users });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

// ✅ Get User by ID
export const getUserById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ message: "User not found" });

    return res.json(user);
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

// ✅ Update User
export const updateUser = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, age } = req.body;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ message: "User not found" });

    const data = {};
    if (name) data.name = name;
    if (age !== undefined) {
      if (Number(age) <= 0) {
        return res.status(400).json({ message: "age must be greater than 0" });
      }
      data.age = Number(age);
    }

    const updatedUser = await prisma.user.update({ where: { id }, data });
    return res.json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

// ✅ Delete User
export const deleteUser = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ message: "User not found" });

    await prisma.user.delete({ where: { id } });
    return res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};
