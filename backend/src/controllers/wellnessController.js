const { WellnessResource, CrisisContact } = require('../models');
const AppError = require('../utils/AppError');

const toDto = (r) => ({
  id: r._id,
  title: r.title,
  category: r.category,
  description: r.description,
  instructions: r.instructions,
  tags: r.tags,
});

exports.listWellness = async (req, res) => {
  const filter = { isActive: true };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.tag) filter.tags = String(req.query.tag).toLowerCase();

  const items = await WellnessResource.find(filter).sort({ category: 1, title: 1 });
  res.json({ success: true, data: { count: items.length, resources: items.map(toDto) } });
};

exports.getWellness = async (req, res) => {
  const item = await WellnessResource.findOne({ _id: req.params.id, isActive: true });
  if (!item) throw new AppError('Wellness suggestion not found', 404);
  res.json({ success: true, data: { resource: toDto(item) } });
};

exports.listCrisisContacts = async (req, res) => {
  const contacts = await CrisisContact.find({ isActive: true }).select('name phone description');
  res.json({
    success: true,
    data: { contacts: contacts.map((c) => ({ id: c._id, name: c.name, phone: c.phone, description: c.description })) },
  });
};
