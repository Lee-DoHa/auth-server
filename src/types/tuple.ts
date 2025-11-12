/**
 * Zanzibar Relation Tuple
 *
 * 형식: (object, relation, subject)
 * 예시: (mail:inbox123, viewer, user:alice)
 *       -> alice는 inbox123를 볼 수 있다
 */

/**
 * 리소스 식별자
 * 형식: namespace:object_id
 * 예시: mail:inbox123, board:post456
 */
export interface ResourceId {
  namespace: string;  // mail, messenger, board, approval
  objectId: string;   // 리소스의 고유 ID
}

/**
 * 주체 (Subject)
 * 사용자 또는 사용자 그룹
 */
export type Subject =
  | { type: 'user'; userId: string }
  | { type: 'userset'; resourceId: ResourceId; relation: string };

/**
 * Relation Tuple
 * Zanzibar의 핵심 데이터 구조
 */
export interface RelationTuple {
  resource: ResourceId;   // 리소스
  relation: string;       // 관계 (viewer, editor, owner, member, etc.)
  subject: Subject;       // 주체
}

/**
 * 리소스 ID를 문자열로 변환
 */
export function resourceToString(resource: ResourceId): string {
  return `${resource.namespace}:${resource.objectId}`;
}

/**
 * 문자열을 리소스 ID로 파싱
 */
export function parseResource(str: string): ResourceId {
  const [namespace, objectId] = str.split(':');
  if (!namespace || !objectId) {
    throw new Error(`Invalid resource format: ${str}`);
  }
  return { namespace, objectId };
}

/**
 * Subject를 문자열로 변환
 */
export function subjectToString(subject: Subject): string {
  if (subject.type === 'user') {
    return `user:${subject.userId}`;
  }
  return `${resourceToString(subject.resourceId)}#${subject.relation}`;
}

/**
 * Tuple을 문자열로 변환 (디버깅용)
 */
export function tupleToString(tuple: RelationTuple): string {
  return `${resourceToString(tuple.resource)}#${tuple.relation}@${subjectToString(tuple.subject)}`;
}
