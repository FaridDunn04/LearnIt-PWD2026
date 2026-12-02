const { PrismaClient } = require('@prisma/client');

// Agar tipe BigInt (kolom id) bisa langsung di-serialize ke JSON oleh Express
BigInt.prototype.toJSON = function () {
  return this.toString();
};

const prisma = new PrismaClient();

module.exports = prisma;