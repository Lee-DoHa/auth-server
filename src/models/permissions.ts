import { AuthorizationSchema, ResourceTypeDefinition } from '../types/schema';

/**
 * 4개 그룹웨어 서비스의 권한 모델 정의
 * - mail: 메일 서비스
 * - messenger: 메신저 서비스
 * - board: 게시판 서비스
 * - approval: 결재 서비스
 */

/**
 * Mail 서비스 권한 모델
 *
 * 관계:
 * - owner: 메일함/메일의 소유자
 * - writer: 메일 작성/전송 가능 (owner 권한 포함)
 * - viewer: 메일 읽기만 가능
 */
const mailPermissions: ResourceTypeDefinition = {
  namespace: 'mail',
  relations: [
    { name: 'owner', inherits: ['writer'] },
    { name: 'writer', inherits: ['viewer'] },
    { name: 'viewer' }
  ]
};

/**
 * Messenger 서비스 권한 모델
 *
 * 관계:
 * - admin: 채팅방 관리자 (멤버 추가/삭제, 설정 변경)
 * - member: 채팅방 멤버 (메시지 전송 가능)
 * - viewer: 읽기 전용 (메시지 읽기만 가능)
 */
const messengerPermissions: ResourceTypeDefinition = {
  namespace: 'messenger',
  relations: [
    { name: 'admin', inherits: ['member'] },
    { name: 'member', inherits: ['viewer'] },
    { name: 'viewer' }
  ]
};

/**
 * Board 서비스 권한 모델
 *
 * 관계:
 * - owner: 게시글 소유자
 * - editor: 게시글 수정 가능
 * - commenter: 댓글 작성 가능
 * - viewer: 읽기만 가능
 */
const boardPermissions: ResourceTypeDefinition = {
  namespace: 'board',
  relations: [
    { name: 'owner', inherits: ['editor'] },
    { name: 'editor', inherits: ['commenter'] },
    { name: 'commenter', inherits: ['viewer'] },
    { name: 'viewer' }
  ]
};

/**
 * Approval 서비스 권한 모델
 *
 * 관계:
 * - owner: 결재 문서 작성자
 * - approver: 결재자 (승인/반려 가능)
 * - viewer: 문서 조회만 가능
 */
const approvalPermissions: ResourceTypeDefinition = {
  namespace: 'approval',
  relations: [
    { name: 'owner', inherits: ['viewer'] },
    { name: 'approver', inherits: ['viewer'] },
    { name: 'viewer' }
  ]
};

/**
 * 그룹웨어 조직도 권한 모델
 *
 * 관계:
 * - manager: 부서 관리자
 * - member: 부서 멤버
 */
const organizationPermissions: ResourceTypeDefinition = {
  namespace: 'organization',
  relations: [
    { name: 'manager', inherits: ['member'] },
    { name: 'member' }
  ]
};

/**
 * 전체 권한 스키마 생성
 */
export function createGroupwareSchema(): AuthorizationSchema {
  const schema = new AuthorizationSchema();

  schema.addResourceType(mailPermissions);
  schema.addResourceType(messengerPermissions);
  schema.addResourceType(boardPermissions);
  schema.addResourceType(approvalPermissions);
  schema.addResourceType(organizationPermissions);

  return schema;
}

/**
 * 권한 모델 설명
 */
export const PERMISSION_DESCRIPTIONS = {
  mail: {
    owner: '메일함/메일의 소유자',
    writer: '메일 작성/전송 가능',
    viewer: '메일 읽기만 가능'
  },
  messenger: {
    admin: '채팅방 관리자 (멤버 관리, 설정 변경)',
    member: '채팅방 멤버 (메시지 전송)',
    viewer: '읽기 전용 (메시지 읽기만)'
  },
  board: {
    owner: '게시글 소유자',
    editor: '게시글 수정 가능',
    commenter: '댓글 작성 가능',
    viewer: '읽기만 가능'
  },
  approval: {
    owner: '결재 문서 작성자',
    approver: '결재자 (승인/반려)',
    viewer: '문서 조회만 가능'
  },
  organization: {
    manager: '부서 관리자',
    member: '부서 멤버'
  }
};
