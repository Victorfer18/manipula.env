import { Router } from 'express';
import { envController } from '../controllers/env.controller.js';

export const envRoutes = Router();

envRoutes.get('/', envController.list);
envRoutes.get('/:key', envController.getOne);
envRoutes.post('/', envController.create);
envRoutes.put('/:key', envController.update);
envRoutes.delete('/:key', envController.remove);
