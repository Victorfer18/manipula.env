import { envService } from '../services/env.service.js';

function getFilename(req) {
  return req.query.file || '.env';
}

export const envController = {
  async list(req, res) {
    try {
      const filename = getFilename(req);
      const data = await envService.read(null, filename);
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getOne(req, res) {
    try {
      const { key } = req.params;
      const filename = getFilename(req);
      const value = await envService.read(key, filename);

      if (value === null) {
        return res.status(404).json({ error: `Variável "${key}" não encontrada` });
      }

      res.json({ key, value });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async create(req, res) {
    try {
      const { key, value } = req.body;

      if (!key || value === undefined) {
        return res.status(400).json({ error: 'Campos "key" e "value" são obrigatórios' });
      }

      const filename = getFilename(req);
      const created = await envService.create(key, value, filename);
      res.status(201).json(created);
    } catch (err) {
      const status = err.message.includes('já existe') ? 409 : 500;
      res.status(status).json({ error: err.message });
    }
  },

  async update(req, res) {
    try {
      const { key } = req.params;
      const { value } = req.body;

      if (value === undefined) {
        return res.status(400).json({ error: 'Campo "value" é obrigatório' });
      }

      const filename = getFilename(req);
      const updated = await envService.update(key, value, filename);
      res.json(updated);
    } catch (err) {
      const status = err.message.includes('não encontrada') ? 404 : 500;
      res.status(status).json({ error: err.message });
    }
  },

  async remove(req, res) {
    try {
      const { key } = req.params;
      const filename = getFilename(req);
      const removed = await envService.remove(key, filename);
      res.json(removed);
    } catch (err) {
      const status = err.message.includes('não encontrada') ? 404 : 500;
      res.status(status).json({ error: err.message });
    }
  },
};
