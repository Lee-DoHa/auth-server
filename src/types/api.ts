import { RelationTuple, Subject, ResourceId } from './tuple';

/**
 * Check API 요청
 * 특정 사용자가 리소스에 대한 권한이 있는지 확인
 */
export interface CheckRequest {
  resource: ResourceId;
  relation: string;
  subject: Subject;
}

/**
 * Check API 응답
 */
export interface CheckResponse {
  allowed: boolean;
  reason?: string; // 디버깅을 위한 이유
}

/**
 * Write API 요청
 * Tuple을 추가하거나 삭제
 */
export interface WriteRequest {
  writes?: RelationTuple[];  // 추가할 튜플들
  deletes?: RelationTuple[]; // 삭제할 튜플들
}

/**
 * Write API 응답
 */
export interface WriteResponse {
  success: boolean;
  message?: string;
}

/**
 * Read API 요청
 * 특정 조건에 맞는 튜플 조회
 */
export interface ReadRequest {
  resource?: ResourceId;
  relation?: string;
  subject?: Subject;
}

/**
 * Read API 응답
 */
export interface ReadResponse {
  tuples: RelationTuple[];
}

/**
 * Expand API 요청
 * 특정 리소스와 관계에 대한 모든 주체 확장
 */
export interface ExpandRequest {
  resource: ResourceId;
  relation: string;
}

/**
 * Expand API 응답
 */
export interface ExpandResponse {
  subjects: Subject[];
}
