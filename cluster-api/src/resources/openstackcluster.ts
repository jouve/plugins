import { KubeObject, KubeObjectInterface } from '@kinvolk/headlamp-plugin/lib/k8s/cluster';
import { ClusterV1Condition, MetaV1Condition } from './common';

const OSC_API_GROUP = 'infrastructure.cluster.x-k8s.io';
const OSC_CRD_NAME = 'openstackclusters.infrastructure.cluster.x-k8s.io';

/**
 * OpenStackCluster (infrastructure.cluster.x-k8s.io) spec — only rendered fields are typed.
 * @see https://cluster-api-openstack.sigs.k8s.io/
 */
export interface OpenStackClusterSpec {
  identityRef?: { name?: string; cloudName?: string };
  controlPlaneEndpoint?: { host?: string; port?: number };
  apiServerLoadBalancer?: { enabled?: boolean };
  externalNetwork?: { id?: string };
}

export interface OpenStackClusterStatus {
  ready?: boolean;
  failureReason?: string;
  failureMessage?: string;
  conditions?: ClusterV1Condition[] | MetaV1Condition[];
}

export interface ClusterApiOpenStackCluster extends KubeObjectInterface {
  spec?: OpenStackClusterSpec;
  status?: OpenStackClusterStatus;
}

/**
 * KubeObject wrapper for OpenStackCluster (CAPO) resources.
 */
export class OpenStackCluster extends KubeObject<ClusterApiOpenStackCluster> {
  static readonly apiName = 'openstackclusters';
  static apiVersion = `${OSC_API_GROUP}/v1beta1`;
  static readonly crdName = OSC_CRD_NAME;
  static readonly isNamespaced = true;
  static readonly kind = 'OpenStackCluster';

  static get detailsRoute() {
    return '/cluster-api/openstackclusters/:namespace/:name';
  }

  static withApiVersion(version: string): typeof OpenStackCluster {
    const versionedClass = class extends OpenStackCluster {} as typeof OpenStackCluster;
    versionedClass.apiVersion = `${OSC_API_GROUP}/${version}`;
    return versionedClass;
  }

  get spec(): OpenStackClusterSpec | undefined {
    return this.jsonData.spec;
  }

  get status(): OpenStackClusterStatus | undefined {
    return this.jsonData.status;
  }

  get conditions(): ClusterV1Condition[] | MetaV1Condition[] | undefined {
    return this.jsonData.status?.conditions;
  }
}
