import { CheckRequest, CheckResponse } from '../types/api';
import { Subject, ResourceId } from '../types/tuple';
import { TupleStore } from '../store/tuple-store';
import { AuthorizationSchema } from '../types/schema';

/**
 * Check Service
 * 권한 확인을 담당하는 핵심 서비스
 */
export class CheckService {
  private visited: Set<string> = new Set();

  constructor(
    private store: TupleStore,
    private schema: AuthorizationSchema
  ) {}

  /**
   * 권한 확인
   */
  check(request: CheckRequest): CheckResponse {
    this.visited.clear();
    const allowed = this.checkInternal(
      request.resource,
      request.relation,
      request.subject
    );

    return {
      allowed,
      reason: allowed
        ? `Subject has ${request.relation} permission`
        : `Subject does not have ${request.relation} permission`
    };
  }

  /**
   * 내부 권한 확인 로직 (재귀)
   */
  private checkInternal(
    resource: ResourceId,
    relation: string,
    subject: Subject
  ): boolean {
    // 무한 루프 방지
    const key = `${resource.namespace}:${resource.objectId}#${relation}@${this.subjectToString(subject)}`;
    if (this.visited.has(key)) {
      return false;
    }
    this.visited.add(key);

    // 1. 직접 권한 확인
    if (this.hasDirectPermission(resource, relation, subject)) {
      return true;
    }

    // 2. 상위 권한을 통한 확인
    // 예: viewer를 체크할 때 owner나 writer가 있는지 확인
    // (owner는 writer를 포함하고, writer는 viewer를 포함)
    const parentRelations = this.schema.getParentRelations(
      resource.namespace,
      relation
    );

    for (const parentRelation of parentRelations) {
      if (parentRelation !== relation) {
        if (this.hasDirectPermission(resource, parentRelation, subject)) {
          return true;
        }
      }
    }

    // 3. Userset을 통한 간접 권한 확인
    // 예: 그룹의 멤버는 그룹이 가진 권한을 상속
    const subjects = this.store.getDirectSubjects(resource, relation);

    for (const s of subjects) {
      if (s.type === 'userset') {
        // userset의 멤버인지 확인
        if (
          this.checkInternal(
            s.resourceId,
            s.relation,
            subject
          )
        ) {
          return true;
        }
      }
    }

    // 4. 상위 권한의 userset도 확인
    for (const parentRelation of parentRelations) {
      if (parentRelation !== relation) {
        const parentSubjects = this.store.getDirectSubjects(
          resource,
          parentRelation
        );

        for (const s of parentSubjects) {
          if (s.type === 'userset') {
            if (
              this.checkInternal(
                s.resourceId,
                s.relation,
                subject
              )
            ) {
              return true;
            }
          }
        }
      }
    }

    return false;
  }

  /**
   * 직접 권한 확인
   */
  private hasDirectPermission(
    resource: ResourceId,
    relation: string,
    subject: Subject
  ): boolean {
    const tuples = this.store.read({ resource, relation });

    for (const tuple of tuples) {
      if (this.subjectsEqual(tuple.subject, subject)) {
        return true;
      }
    }

    return false;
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

  /**
   * Subject를 문자열로 변환
   */
  private subjectToString(subject: Subject): string {
    if (subject.type === 'user') {
      return `user:${subject.userId}`;
    }
    return `${subject.resourceId.namespace}:${subject.resourceId.objectId}#${subject.relation}`;
  }
}
