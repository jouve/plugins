import { KubeObject, KubeObjectInterface } from '@kinvolk/headlamp-plugin/lib/k8s/cluster';
import { ObjectMeta } from './common';
import { RKE2ControlPlaneSpec } from './rke2controlplane';

const RKE2CPT_API_GROUP = 'controlplane.cluster.x-k8s.io';
const RKE2CPT_CRD_NAME = 'rke2controlplanetemplates.controlplane.cluster.x-k8s.io';

export interface RKE2ControlPlaneTemplateSpec {
  template: {
    metadata?: ObjectMeta;
    spec?: RKE2ControlPlaneSpec;
  };
}

export interface ClusterApiRKE2ControlPlaneTemplate extends KubeObjectInterface {
  spec?: RKE2ControlPlaneTemplateSpec;
}

/**
 * KubeObject wrapper for RKE2ControlPlaneTemplate resources.
 */
export class RKE2ControlPlaneTemplate extends KubeObject<ClusterApiRKE2ControlPlaneTemplate> {
  static readonly apiName = 'rke2controlplanetemplates';
  static apiVersion = `${RKE2CPT_API_GROUP}/v1beta1`;
  static readonly crdName = RKE2CPT_CRD_NAME;
  static readonly isNamespaced = true;
  static readonly kind = 'RKE2ControlPlaneTemplate';

  static get detailsRoute() {
    return '/cluster-api/rke2controlplanetemplates/:namespace/:name';
  }

  static withApiVersion(version: string): typeof RKE2ControlPlaneTemplate {
    const versionedClass =
      class extends RKE2ControlPlaneTemplate {} as typeof RKE2ControlPlaneTemplate;
    versionedClass.apiVersion = `${RKE2CPT_API_GROUP}/${version}`;
    return versionedClass;
  }

  get spec(): RKE2ControlPlaneTemplateSpec | undefined {
    return this.jsonData.spec;
  }

  get templateMetadata(): ObjectMeta | undefined {
    return this.jsonData.spec?.template?.metadata;
  }

  get templateVersion(): string | undefined {
    return this.jsonData.spec?.template?.spec?.version;
  }
}
