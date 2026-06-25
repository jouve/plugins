import { KubeObject, KubeObjectInterface } from '@kinvolk/headlamp-plugin/lib/k8s/cluster';
import { ObjectMeta } from './common';
import { RKE2ConfigSpec } from './rke2config';

const RKE2CT_API_GROUP = 'bootstrap.cluster.x-k8s.io';
const RKE2CT_CRD_NAME = 'rke2configtemplates.bootstrap.cluster.x-k8s.io';

export interface RKE2ConfigTemplateSpec {
  template: {
    metadata?: ObjectMeta;
    spec?: RKE2ConfigSpec;
  };
}

export interface ClusterApiRKE2ConfigTemplate extends KubeObjectInterface {
  spec?: RKE2ConfigTemplateSpec;
}

/**
 * KubeObject wrapper for RKE2ConfigTemplate bootstrap templates.
 */
export class RKE2ConfigTemplate extends KubeObject<ClusterApiRKE2ConfigTemplate> {
  static readonly apiName = 'rke2configtemplates';
  static apiVersion = `${RKE2CT_API_GROUP}/v1beta1`;
  static readonly crdName = RKE2CT_CRD_NAME;
  static readonly isNamespaced = true;
  static readonly kind = 'RKE2ConfigTemplate';

  static get detailsRoute() {
    return '/cluster-api/rke2configtemplates/:namespace/:name';
  }

  static withApiVersion(version: string): typeof RKE2ConfigTemplate {
    const versionedClass = class extends RKE2ConfigTemplate {} as typeof RKE2ConfigTemplate;
    versionedClass.apiVersion = `${RKE2CT_API_GROUP}/${version}`;
    return versionedClass;
  }

  get spec(): RKE2ConfigTemplateSpec | undefined {
    return this.jsonData.spec;
  }

  get templateMetadata(): ObjectMeta | undefined {
    return this.jsonData.spec?.template?.metadata;
  }
}
