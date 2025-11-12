import express, { Request, Response } from 'express';
import cors from 'cors';
import { tupleStore } from './store/tuple-store';
import { CheckService } from './api/check';
import { WriteService } from './api/write';
import { createGroupwareSchema } from './models/permissions';
import { CheckRequest, WriteRequest, ReadRequest } from './types/api';

const app = express();
const PORT = 3000;

// 미들웨어
app.use(cors());
app.use(express.json());

// 권한 스키마 및 서비스 초기화
const schema = createGroupwareSchema();
const checkService = new CheckService(tupleStore, schema);
const writeService = new WriteService(tupleStore);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'Zanzibar Auth POC' });
});

/**
 * POST /check
 * 권한 확인
 */
app.post('/check', (req: Request, res: Response) => {
  try {
    const request: CheckRequest = req.body;
    const response = checkService.check(request);
    res.json(response);
  } catch (error) {
    res.status(400).json({
      allowed: false,
      reason: error instanceof Error ? error.message : 'Invalid request'
    });
  }
});

/**
 * POST /write
 * Tuple 추가/삭제
 */
app.post('/write', (req: Request, res: Response) => {
  try {
    const request: WriteRequest = req.body;
    const response = writeService.write(request);
    res.json(response);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : 'Invalid request'
    });
  }
});

/**
 * POST /read
 * Tuple 조회
 */
app.post('/read', (req: Request, res: Response) => {
  try {
    const request: ReadRequest = req.body;
    const response = writeService.read(request);
    res.json(response);
  } catch (error) {
    res.status(400).json({
      tuples: [],
      error: error instanceof Error ? error.message : 'Invalid request'
    });
  }
});

/**
 * GET /tuples
 * 모든 Tuple 조회 (디버깅용)
 */
app.get('/tuples', (req: Request, res: Response) => {
  const response = writeService.readAll();
  res.json(response);
});

/**
 * DELETE /tuples
 * 모든 Tuple 삭제 (테스트용)
 */
app.delete('/tuples', (req: Request, res: Response) => {
  const response = writeService.clear();
  res.json(response);
});

/**
 * GET /schema
 * 권한 스키마 정보 조회
 */
app.get('/schema', (req: Request, res: Response) => {
  res.json({
    services: ['mail', 'messenger', 'board', 'approval', 'organization'],
    relations: {
      mail: schema.getAllRelations('mail'),
      messenger: schema.getAllRelations('messenger'),
      board: schema.getAllRelations('board'),
      approval: schema.getAllRelations('approval'),
      organization: schema.getAllRelations('organization')
    }
  });
});

// 서버 시작
app.listen(PORT, () => {
  console.log(`🚀 Zanzibar Auth Server is running on http://localhost:${PORT}`);
  console.log(`📖 API Endpoints:`);
  console.log(`   - POST /check       : Check permission`);
  console.log(`   - POST /write       : Write tuples`);
  console.log(`   - POST /read        : Read tuples`);
  console.log(`   - GET  /tuples      : Get all tuples`);
  console.log(`   - DELETE /tuples    : Clear all tuples`);
  console.log(`   - GET  /schema      : Get schema info`);
});

export default app;
