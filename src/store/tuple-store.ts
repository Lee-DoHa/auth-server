import {
  RelationTuple,
  Subject,
  ResourceId,
  tupleToString,
  resourceToString,
  subjectToString
} from '../types/tuple';

/**
 * 인메모리 Tuple Store
 * 실제 프로덕션에서는 데이터베이스 사용
 */
export class TupleStore {
  // Tuple을 저장하는 Set (중복 방지)
  private tuples: Set<string> = new Set();
  // 빠른 조회를 위한 인덱스
  private tupleObjects: Map<string, RelationTuple> = new Map();

  /**
   * Tuple 추가
   */
  write(tuple: RelationTuple): void {
    const key = tupleToString(tuple);
    this.tuples.add(key);
    this.tupleObjects.set(key, tuple);
  }

  /**
   * 여러 Tuple 추가
   */
  writeMany(tuples: RelationTuple[]): void {
    tuples.forEach(tuple => this.write(tuple));
  }

  /**
   * Tuple 삭제
   */
  delete(tuple: RelationTuple): void {
    const key = tupleToString(tuple);
    this.tuples.delete(key);
    this.tupleObjects.delete(key);
  }

  /**
   * 여러 Tuple 삭제
   */
  deleteMany(tuples: RelationTuple[]): void {
    tuples.forEach(tuple => this.delete(tuple));
  }

  /**
   * 특정 조건에 맞는 Tuple 조회
   */
  read(filter: {
    resource?: ResourceId;
    relation?: string;
    subject?: Subject;
  }): RelationTuple[] {
    const results: RelationTuple[] = [];

    for (const tuple of this.tupleObjects.values()) {
      let match = true;

      // 리소스 필터
      if (filter.resource) {
        if (
          tuple.resource.namespace !== filter.resource.namespace ||
          tuple.resource.objectId !== filter.resource.objectId
        ) {
          match = false;
        }
      }

      // 관계 필터
      if (filter.relation && tuple.relation !== filter.relation) {
        match = false;
      }

      // 주체 필터
      if (filter.subject) {
        if (!this.subjectsEqual(tuple.subject, filter.subject)) {
          match = false;
        }
      }

      if (match) {
        results.push(tuple);
      }
    }

    return results;
  }

  /**
   * 특정 리소스와 관계에 대한 직접적인 주체 목록 반환
   */
  getDirectSubjects(resource: ResourceId, relation: string): Subject[] {
    const tuples = this.read({ resource, relation });
    return tuples.map(t => t.subject);
  }

  /**
   * 모든 Tuple 반환 (디버깅용)
   */
  getAll(): RelationTuple[] {
    return Array.from(this.tupleObjects.values());
  }

  /**
   * 저장된 Tuple 개수
   */
  size(): number {
    return this.tuples.size;
  }

  /**
   * 모든 Tuple 삭제
   */
  clear(): void {
    this.tuples.clear();
    this.tupleObjects.clear();
  }

  /**
   * 두 Subject가 같은지 비교
   */
  private subjectsEqual(s1: Subject, s2: Subject): boolean {
    if (s1.type !== s2.type) return false;

    if (s1.type === 'user' && s2.type === 'user') {
      return s1.userId === s2.userId;
    }

    if (s1.type === 'userset' && s2.type === 'userset') {
      return (
        s1.resourceId.namespace === s2.resourceId.namespace &&
        s1.resourceId.objectId === s2.resourceId.objectId &&
        s1.relation === s2.relation
      );
    }

    return false;
  }
}

// 싱글톤 인스턴스
export const tupleStore = new TupleStore();
