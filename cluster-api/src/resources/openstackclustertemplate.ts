import { KubeObject, KubeObjectInterface } from '@kinvolk/headlamp-plugin/lib/k8s/cluster';
import { ObjectMeta } from './common';
import { OpenStackClusterSpec } from './openstackcluster';

const OSCT_API_GROUP = 'infrastructure.cluster.x-k8s.io';
const OSCT_CRD_NAME = 'openstackclustertemplates.infrastructure.cluster.x-k8s.io';

export interface OpenStackClusterTemplateSpec {
  template: {
    metadata?: ObjectMeta;
    spec?: OpenStackClusterSpec;
  };
}

export interface ClusterApiOpenStackClusterTemplate extends KubeObjectInterface {
  spec?: OpenStackClusterTemplateSpec;
}

/**
 * KubeObject wrapper for OpenStackClusterTemplate (CAPO) resources.
 */
export class OpenStackClusterTemplate extends KubeObject<ClusterApiOpenStackClusterTemplate> {
  static readonly apiName = 'openstackclustertemplates';
  static apiVersion = `${OSCT_API_GROUP}/v1beta1`;
  static readonly crdName = OSCT_CRD_NAME;
  static readonly isNamespaced = true;
  static readonly kind = 'OpenStackClusterTemplate';

  static get detailsRoute() {
    return '/cluster-api/openstackclustertemplates/:namespace/:name';
  }

  static withApiVersion(version: string): typeof OpenStackClusterTemplate {
    const versionedClass =
      class extends OpenStackClusterTemplate {} as typeof OpenStackClusterTemplate;
    versionedClass.apiVersion = `${OSCT_API_GROUP}/${version}`;
    return versionedClass;
  }

  get spec(): OpenStackClusterTemplateSpec | undefined {
    return this.jsonData.spec;
  }

  get templateMetadata(): ObjectMeta | undefined {
    return this.jsonData.spec?.template?.metadata;
  }
}
