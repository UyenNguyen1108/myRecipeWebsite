import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import path from 'path';
import fs from 'fs';
import app from '../app';
import sequelize from '../config/database';

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('POST /api/upload', () => {
  it('uploads an image and returns the URL', async () => {
    const testImagePath = path.join(__dirname, 'test-image.png');
    // Create a minimal valid PNG (1x1 pixel)
    const pngBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    fs.writeFileSync(testImagePath, pngBuffer);

    const res = await request(app)
      .post('/api/upload')
      .attach('image', testImagePath);

    expect(res.status).toBe(200);
    expect(res.body.url).toMatch(/^\/uploads\/.+\.png$/);

    fs.unlinkSync(testImagePath);
  });

  it('rejects files over 5MB', async () => {
    const testImagePath = path.join(__dirname, 'large-image.png');
    const largeBuffer = Buffer.alloc(6 * 1024 * 1024);
    fs.writeFileSync(testImagePath, largeBuffer);

    const res = await request(app)
      .post('/api/upload')
      .attach('image', testImagePath);

    expect(res.status).toBe(400);

    fs.unlinkSync(testImagePath);
  });

  it('rejects non-image files', async () => {
    const testFilePath = path.join(__dirname, 'test.txt');
    fs.writeFileSync(testFilePath, 'not an image');

    const res = await request(app)
      .post('/api/upload')
      .attach('image', testFilePath);

    expect(res.status).toBe(400);

    fs.unlinkSync(testFilePath);
  });
});
