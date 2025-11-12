/**
 * Zanzibar Auth POC 테스트 시나리오
 *
 * 시나리오:
 * - Alice, Bob, Charlie 3명의 사용자
 * - Engineering 부서와 Sales 부서
 * - 각 서비스별 권한 테스트
 */

import { tupleStore } from './store/tuple-store';
import { CheckService } from './api/check';
import { WriteService } from './api/write';
import { createGroupwareSchema } from './models/permissions';
import { RelationTuple, Subject } from './types/tuple';

// 서비스 초기화
const schema = createGroupwareSchema();
const checkService = new CheckService(tupleStore, schema);
const writeService = new WriteService(tupleStore);

// 헬퍼 함수
function createUser(userId: string): Subject {
  return { type: 'user', userId };
}

function checkPermission(
  namespace: string,
  objectId: string,
  relation: string,
  userId: string
): boolean {
  const result = checkService.check({
    resource: { namespace, objectId },
    relation,
    subject: createUser(userId)
  });
  return result.allowed;
}

console.log('🧪 Zanzibar Auth POC - Test Scenarios\n');
console.log('=' .repeat(60));

// ============================================
// 테스트 시나리오 1: Mail 서비스
// ============================================
console.log('\n📧 Test 1: Mail Service');
console.log('-'.repeat(60));

const mailTuples: RelationTuple[] = [
  // Alice는 inbox1의 owner
  {
    resource: { namespace: 'mail', objectId: 'inbox1' },
    relation: 'owner',
    subject: createUser('alice')
  },
  // Bob은 inbox1의 viewer
  {
    resource: { namespace: 'mail', objectId: 'inbox1' },
    relation: 'viewer',
    subject: createUser('bob')
  }
];

writeService.write({ writes: mailTuples });

console.log('Setup:');
console.log('  - Alice: owner of inbox1');
console.log('  - Bob: viewer of inbox1');
console.log('\nChecking permissions:');

const tests1 = [
  { user: 'alice', relation: 'owner', expected: true },
  { user: 'alice', relation: 'writer', expected: true }, // owner는 writer 포함
  { user: 'alice', relation: 'viewer', expected: true }, // owner는 viewer 포함
  { user: 'bob', relation: 'viewer', expected: true },
  { user: 'bob', relation: 'writer', expected: false }, // bob은 viewer만
  { user: 'charlie', relation: 'viewer', expected: false } // charlie는 권한 없음
];

tests1.forEach(({ user, relation, expected }) => {
  const result = checkPermission('mail', 'inbox1', relation, user);
  const status = result === expected ? '✅' : '❌';
  console.log(`  ${status} ${user} ${relation} inbox1: ${result}`);
});

// ============================================
// 테스트 시나리오 2: Messenger 서비스 (조직 기반)
// ============================================
console.log('\n💬 Test 2: Messenger Service with Organization');
console.log('-'.repeat(60));

// 기존 데이터 클리어
writeService.clear();

const messengerTuples: RelationTuple[] = [
  // Engineering 부서 생성
  {
    resource: { namespace: 'organization', objectId: 'engineering' },
    relation: 'member',
    subject: createUser('alice')
  },
  {
    resource: { namespace: 'organization', objectId: 'engineering' },
    relation: 'member',
    subject: createUser('bob')
  },
  // Engineering 부서 멤버들은 engineering-chat의 member
  {
    resource: { namespace: 'messenger', objectId: 'engineering-chat' },
    relation: 'member',
    subject: {
      type: 'userset',
      resourceId: { namespace: 'organization', objectId: 'engineering' },
      relation: 'member'
    }
  },
  // Alice는 engineering-chat의 admin
  {
    resource: { namespace: 'messenger', objectId: 'engineering-chat' },
    relation: 'admin',
    subject: createUser('alice')
  }
];

writeService.write({ writes: messengerTuples });

console.log('Setup:');
console.log('  - Alice, Bob: members of Engineering department');
console.log('  - Engineering members: members of engineering-chat');
console.log('  - Alice: admin of engineering-chat');
console.log('\nChecking permissions:');

const tests2 = [
  { user: 'alice', relation: 'admin', expected: true },
  { user: 'alice', relation: 'member', expected: true }, // admin은 member 포함
  { user: 'bob', relation: 'member', expected: true }, // 부서 멤버 → 채팅 멤버
  { user: 'bob', relation: 'admin', expected: false },
  { user: 'charlie', relation: 'member', expected: false } // 부서 멤버 아님
];

tests2.forEach(({ user, relation, expected }) => {
  const result = checkPermission('messenger', 'engineering-chat', relation, user);
  const status = result === expected ? '✅' : '❌';
  console.log(`  ${status} ${user} ${relation} engineering-chat: ${result}`);
});

// ============================================
// 테스트 시나리오 3: Board 서비스
// ============================================
console.log('\n📋 Test 3: Board Service');
console.log('-'.repeat(60));

writeService.clear();

const boardTuples: RelationTuple[] = [
  // Alice는 post123의 owner
  {
    resource: { namespace: 'board', objectId: 'post123' },
    relation: 'owner',
    subject: createUser('alice')
  },
  // Bob은 post123의 commenter
  {
    resource: { namespace: 'board', objectId: 'post123' },
    relation: 'commenter',
    subject: createUser('bob')
  },
  // Charlie는 post123의 viewer
  {
    resource: { namespace: 'board', objectId: 'post123' },
    relation: 'viewer',
    subject: createUser('charlie')
  }
];

writeService.write({ writes: boardTuples });

console.log('Setup:');
console.log('  - Alice: owner of post123');
console.log('  - Bob: commenter of post123');
console.log('  - Charlie: viewer of post123');
console.log('\nChecking permissions:');

const tests3 = [
  { user: 'alice', relation: 'owner', expected: true },
  { user: 'alice', relation: 'editor', expected: true }, // owner는 editor 포함
  { user: 'alice', relation: 'commenter', expected: true },
  { user: 'alice', relation: 'viewer', expected: true },
  { user: 'bob', relation: 'commenter', expected: true },
  { user: 'bob', relation: 'viewer', expected: true }, // commenter는 viewer 포함
  { user: 'bob', relation: 'editor', expected: false },
  { user: 'charlie', relation: 'viewer', expected: true },
  { user: 'charlie', relation: 'commenter', expected: false }
];

tests3.forEach(({ user, relation, expected }) => {
  const result = checkPermission('board', 'post123', relation, user);
  const status = result === expected ? '✅' : '❌';
  console.log(`  ${status} ${user} ${relation} post123: ${result}`);
});

// ============================================
// 테스트 시나리오 4: Approval 서비스
// ============================================
console.log('\n✅ Test 4: Approval Service');
console.log('-'.repeat(60));

writeService.clear();

const approvalTuples: RelationTuple[] = [
  // Alice는 document456의 owner (작성자)
  {
    resource: { namespace: 'approval', objectId: 'document456' },
    relation: 'owner',
    subject: createUser('alice')
  },
  // Bob은 document456의 approver (결재자)
  {
    resource: { namespace: 'approval', objectId: 'document456' },
    relation: 'approver',
    subject: createUser('bob')
  },
  // Charlie도 document456의 approver
  {
    resource: { namespace: 'approval', objectId: 'document456' },
    relation: 'approver',
    subject: createUser('charlie')
  }
];

writeService.write({ writes: approvalTuples });

console.log('Setup:');
console.log('  - Alice: owner of document456');
console.log('  - Bob, Charlie: approvers of document456');
console.log('\nChecking permissions:');

const tests4 = [
  { user: 'alice', relation: 'owner', expected: true },
  { user: 'alice', relation: 'viewer', expected: true }, // owner는 viewer 포함
  { user: 'alice', relation: 'approver', expected: false }, // owner ≠ approver
  { user: 'bob', relation: 'approver', expected: true },
  { user: 'bob', relation: 'viewer', expected: true }, // approver는 viewer 포함
  { user: 'charlie', relation: 'approver', expected: true },
  { user: 'charlie', relation: 'viewer', expected: true }
];

tests4.forEach(({ user, relation, expected }) => {
  const result = checkPermission('approval', 'document456', relation, user);
  const status = result === expected ? '✅' : '❌';
  console.log(`  ${status} ${user} ${relation} document456: ${result}`);
});

// ============================================
// 요약
// ============================================
console.log('\n' + '='.repeat(60));
console.log('✨ All tests completed!\n');

// 최종 상태 출력
console.log('📊 Final tuple count:', tupleStore.size());
console.log('\n💡 Try the REST API:');
console.log('   npm run dev    # Start the server');
console.log('   curl -X POST http://localhost:3000/check -H "Content-Type: application/json" \\');
console.log('        -d \'{"resource":{"namespace":"mail","objectId":"inbox1"},"relation":"viewer","subject":{"type":"user","userId":"alice"}}\'');
