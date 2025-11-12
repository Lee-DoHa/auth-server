import { WriteRequest, WriteResponse, ReadRequest, ReadResponse } from '../types/api';
import { TupleStore } from '../store/tuple-store';

/**
 * Write Service
 * 권한 추가/삭제를 담당하는 서비스
 */
export class WriteService {
  constructor(private store: TupleStore) {}

  /**
   * Tuple 쓰기 (추가/삭제)
   */
  write(request: WriteRequest): WriteResponse {
    try {
      // 삭제 먼저 처리
      if (request.deletes && request.deletes.length > 0) {
        this.store.deleteMany(request.deletes);
      }

      // 추가 처리
      if (request.writes && request.writes.length > 0) {
        this.store.writeMany(request.writes);
      }

      return {
        success: true,
        message: `Processed ${request.writes?.length || 0} writes and ${request.deletes?.length || 0} deletes`
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Tuple 읽기
   */
  read(request: ReadRequest): ReadResponse {
    const tuples = this.store.read({
      resource: request.resource,
      relation: request.relation,
      subject: request.subject
    });

    return { tuples };
  }

  /**
   * 모든 Tuple 조회 (디버깅용)
   */
  readAll(): ReadResponse {
    return { tuples: this.store.getAll() };
  }

  /**
   * 모든 Tuple 삭제 (테스트용)
   */
  clear(): WriteResponse {
    this.store.clear();
    return {
      success: true,
      message: 'All tuples cleared'
    };
  }
}
