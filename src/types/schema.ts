/**
 * 권한 모델 스키마
 * 각 서비스의 리소스 타입과 관계를 정의
 */

/**
 * 관계 정의
 */
export interface RelationDefinition {
  name: string;
  // 이 관계가 다른 관계로부터 상속받는지 (예: editor는 viewer를 포함)
  inherits?: string[];
}

/**
 * 리소스 타입 정의
 */
export interface ResourceTypeDefinition {
  namespace: string;
  relations: RelationDefinition[];
}

/**
 * 전체 권한 스키마
 */
export class AuthorizationSchema {
  private resourceTypes: Map<string, ResourceTypeDefinition> = new Map();

  addResourceType(def: ResourceTypeDefinition): void {
    this.resourceTypes.set(def.namespace, def);
  }

  getResourceType(namespace: string): ResourceTypeDefinition | undefined {
    return this.resourceTypes.get(namespace);
  }

  getAllRelations(namespace: string): string[] {
    const def = this.getResourceType(namespace);
    if (!def) return [];
    return def.relations.map(r => r.name);
  }

  /**
   * 관계의 상속 관계를 고려하여 확장된 관계 목록 반환
   * 예: editor가 요청되면 [editor, viewer] 반환
   */
  getExpandedRelations(namespace: string, relation: string): string[] {
    const def = this.getResourceType(namespace);
    if (!def) return [relation];

    const relationDef = def.relations.find(r => r.name === relation);
    if (!relationDef) return [relation];

    const expanded = [relation];
    if (relationDef.inherits) {
      for (const inherited of relationDef.inherits) {
        expanded.push(...this.getExpandedRelations(namespace, inherited));
      }
    }

    return [...new Set(expanded)]; // 중복 제거
  }

  /**
   * 특정 관계를 포함하는 상위 관계 목록 반환
   * 예: viewer가 요청되면 [viewer, writer, owner] 반환
   * (owner는 writer를 포함하고, writer는 viewer를 포함)
   */
  getParentRelations(namespace: string, relation: string): string[] {
    const def = this.getResourceType(namespace);
    if (!def) return [relation];

    const parents = [relation];

    // 모든 관계를 순회하면서 현재 관계를 상속하는 관계 찾기
    for (const rel of def.relations) {
      const expanded = this.getExpandedRelations(namespace, rel.name);
      if (expanded.includes(relation) && rel.name !== relation) {
        parents.push(rel.name);
        // 재귀적으로 상위 관계도 추가
        const upperParents = this.getParentRelations(namespace, rel.name);
        parents.push(...upperParents.filter(p => p !== rel.name));
      }
    }

    return [...new Set(parents)]; // 중복 제거
  }
}
