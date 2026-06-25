import { KubeObject, KubeObjectInterface } from '@kinvolk/headlamp-plugin/lib/k8s/cluster';
import { ObjectMeta } from './common';
import { OpenStackMachineSpec } from './openstackmachine';

const OSMT_API_GROUP = 'infrastructure.cluster.x-k8s.io';
const OSMT_CRD_NAME = 'openstackmachinetemplates.infrastructure.cluster.x-k8s.io';

export interface OpenStackMachineTemplateSpec {
  template: {
    metadata?: ObjectMeta;
    spec?: OpenStackMachineSpec;
  };
}

export interface ClusterApiOpenStackMachineTemplate extends KubeObjectInterface {
  spec?: OpenStackMachineTemplateSpec;
}

/**
 * KubeObject wrapper for OpenStackMachineTemplate (CAPO) resources.
 */
export class OpenStackMachineTemplate extends KubeObject<ClusterApiOpenStackMachineTemplate> {
  static readonly apiName = 'openstackmachinetemplates';
  static apiVersion = `${OSMT_API_GROUP}/v1beta1`;
  static readonly crdName = OSMT_CRD_NAME;
  static readonly isNamespaced = true;
  static readonly kind = 'OpenStackMachineTemplate';

  static get detailsRoute() {
    return '/cluster-api/openstackmachinetemplates/:namespace/:name';
  }

  static withApiVersion(version: string): typeof OpenStackMachineTemplate {
    const versionedClass =
      class extends OpenStackMachineTemplate {} as typeof OpenStackMachineTemplate;
    versionedClass.apiVersion = `${OSMT_API_GROUP}/${version}`;
    return versionedClass;
  }

  get spec(): OpenStackMachineTemplateSpec | undefined {
    return this.jsonData.spec;
  }

  get templateMetadata(): ObjectMeta | undefined {
    return this.jsonData.spec?.template?.metadata;
  }

  get templateFlavor(): string | undefined {
    return (
      this.jsonData.spec?.template?.spec?.flavor ?? this.jsonData.spec?.template?.spec?.flavorID
    );
  }
}
