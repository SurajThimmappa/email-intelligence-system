import { Router, Request, Response } from 'express';

const router = Router();

// Example route
router.get('/', (_req: Request, res: Response) => {
  return res.json({ message: 'API is working!' });
});

// Example data route
router.get('/items', (_req: Request, res: Response) => {
  const items = [
    { id: 1, name: 'Item 1', description: 'First item' },
    { id: 2, name: 'Item 2', description: 'Second item' },
    { id: 3, name: 'Item 3', description: 'Third item' },
  ];
  return res.json(items);
});

// Example POST route
router.post('/items', (req: Request, res: Response) => {
  const { name, description } = req.body;
  
  if (!name || !description) {
    return res.status(400).json({ error: 'Name and description are required' });
  }

  const newItem = {
    id: Date.now(),
    name,
    description,
  };

  return res.status(201).json(newItem);
});

export default router;

