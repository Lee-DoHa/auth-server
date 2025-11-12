# Zanzibar 기반 통합 권한 관리 시스템 POC

Google Zanzibar를 참고하여 구현한 그룹웨어 통합 권한 관리 시스템 POC입니다.

## 🎯 개요

이 프로젝트는 다음 4개의 그룹웨어 서비스에 대한 통합 권한 관리를 제공합니다:

- **Mail** (메일): 메일함 및 메일 접근 권한
- **Messenger** (메신저): 채팅방 접근 및 관리 권한
- **Board** (게시판): 게시글 읽기/쓰기/댓글 권한
- **Approval** (결재): 결재 문서 작성/승인/조회 권한

## 🏗️ 아키텍처

### Zanzibar 핵심 개념

Zanzibar는 **Relation Tuple** 기반의 권한 관리 시스템입니다.

```
Tuple 형식: (object, relation, subject)
예시: (mail:inbox123, viewer, user:alice)
     → alice는 inbox123을 볼 수 있다
```

### 주요 컴포넌트

```
┌─────────────────────────────────────────┐
│         Application Layer               │
│  (mail, messenger, board, approval)     │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│         Authorization API               │
│  - Check API (권한 확인)                │
│  - Write API (권한 부여/삭제)           │
│  - Read API (권한 조회)                 │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│         Tuple Store                     │
│  (Relation Tuples 저장소)               │
└─────────────────────────────────────────┘
```

## 📋 권한 모델

### 1. Mail 서비스

```
owner  ──inherits──> writer  ──inherits──> viewer
```

- **owner**: 메일함/메일의 소유자 (모든 권한)
- **writer**: 메일 작성/전송 가능
- **viewer**: 메일 읽기만 가능

### 2. Messenger 서비스

```
admin  ──inherits──> member  ──inherits──> viewer
```

- **admin**: 채팅방 관리자 (멤버 추가/삭제, 설정 변경)
- **member**: 채팅방 멤버 (메시지 전송)
- **viewer**: 읽기 전용

### 3. Board 서비스

```
owner  ──inherits──> editor  ──inherits──> commenter  ──inherits──> viewer
```

- **owner**: 게시글 소유자 (모든 권한)
- **editor**: 게시글 수정 가능
- **commenter**: 댓글 작성 가능
- **viewer**: 읽기만 가능

### 4. Approval 서비스

```
owner  ──inherits──> viewer
approver  ──inherits──> viewer
```

- **owner**: 결재 문서 작성자
- **approver**: 결재자 (승인/반려)
- **viewer**: 문서 조회만 가능

## 🚀 실행 방법

### 1. 의존성 설치

```bash
npm install
```

### 2. 테스트 시나리오 실행

```bash
npm run test
```

다음과 같은 시나리오를 테스트합니다:
- Mail 서비스 권한 확인
- Messenger 서비스 + 조직도 연동
- Board 서비스 계층적 권한
- Approval 서비스 결재 권한

### 3. REST API 서버 실행

```bash
npm run dev
```

서버가 `http://localhost:3000`에서 실행됩니다.

## 📡 API 사용 예시

### 1. 권한 확인 (Check API)

```bash
curl -X POST http://localhost:3000/check \
  -H "Content-Type: application/json" \
  -d '{
    "resource": {
      "namespace": "mail",
      "objectId": "inbox123"
    },
    "relation": "viewer",
    "subject": {
      "type": "user",
      "userId": "alice"
    }
  }'
```

응답:
```json
{
  "allowed": true,
  "reason": "Subject has viewer permission"
}
```

### 2. 권한 부여 (Write API)

```bash
curl -X POST http://localhost:3000/write \
  -H "Content-Type: application/json" \
  -d '{
    "writes": [
      {
        "resource": {
          "namespace": "mail",
          "objectId": "inbox123"
        },
        "relation": "owner",
        "subject": {
          "type": "user",
          "userId": "alice"
        }
      }
    ]
  }'
```

### 3. 조직 기반 권한 (Userset)

조직의 모든 멤버에게 권한 부여:

```bash
curl -X POST http://localhost:3000/write \
  -H "Content-Type: application/json" \
  -d '{
    "writes": [
      {
        "resource": {
          "namespace": "organization",
          "objectId": "engineering"
        },
        "relation": "member",
        "subject": {
          "type": "user",
          "userId": "alice"
        }
      },
      {
        "resource": {
          "namespace": "messenger",
          "objectId": "engineering-chat"
        },
        "relation": "member",
        "subject": {
          "type": "userset",
          "resourceId": {
            "namespace": "organization",
            "objectId": "engineering"
          },
          "relation": "member"
        }
      }
    ]
  }'
```

이제 `engineering` 부서의 모든 멤버는 자동으로 `engineering-chat`에 접근할 수 있습니다!

### 4. 모든 Tuple 조회

```bash
curl http://localhost:3000/tuples
```

### 5. 권한 스키마 조회

```bash
curl http://localhost:3000/schema
```

## 🔍 주요 기능

### 1. 계층적 권한 상속
- `owner`는 자동으로 `editor`, `viewer` 권한 포함
- 권한 체크 시 상속 관계를 자동으로 고려

### 2. Userset 기반 그룹 권한
- 조직도, 부서, 팀 등을 userset으로 표현
- 그룹 멤버십 기반 권한 자동 상속
- 중첩된 그룹도 재귀적으로 확인

### 3. 재귀적 권한 확인
- 직접 권한 확인
- 상속된 권한 확인
- Userset을 통한 간접 권한 확인
- 무한 루프 방지

## 📁 프로젝트 구조

```
src/
├── types/           # 타입 정의
│   ├── tuple.ts     # Relation Tuple 정의
│   ├── schema.ts    # 권한 스키마
│   └── api.ts       # API 요청/응답 타입
├── store/           # 데이터 저장소
│   └── tuple-store.ts  # 인메모리 Tuple Store
├── api/             # API 서비스
│   ├── check.ts     # Check API (권한 확인)
│   └── write.ts     # Write API (권한 쓰기)
├── models/          # 권한 모델
│   └── permissions.ts  # 4개 서비스 권한 정의
├── index.ts         # Express 서버
└── test.ts          # 테스트 시나리오
```

## 🎓 학습 포인트

### Zanzibar의 핵심 장점

1. **확장성**: 수십억 개의 권한 관계 처리 가능
2. **유연성**: 다양한 권한 모델 표현 가능
3. **일관성**: 모든 서비스가 동일한 권한 시스템 사용
4. **성능**: 효율적인 권한 확인 알고리즘

### 실제 프로덕션에서는

- **데이터베이스**: PostgreSQL, Spanner 등 사용
- **캐싱**: Redis를 통한 권한 체크 결과 캐싱
- **분산 처리**: 샤딩을 통한 수평 확장
- **감사**: 모든 권한 변경 이력 추적

## 📚 참고 자료

- [Google Zanzibar Paper](https://research.google/pubs/pub48190/)
- [Zanzibar: Google's Consistent, Global Authorization System](https://www.youtube.com/watch?v=mstZT431AeQ)

## 🔧 향후 개선 사항

- [ ] PostgreSQL 연동
- [ ] Redis 캐싱
- [ ] GraphQL API 지원
- [ ] 권한 변경 이력 추적
- [ ] 성능 벤치마크
- [ ] Docker 컨테이너화

## 📝 라이센스

MIT