import { KubeObject, KubeObjectInterface } from '@kinvolk/headlamp-plugin/lib/k8s/cluster';
import { ClusterV1Condition, MetaV1Condition } from './common';

const OSM_API_GROUP = 'infrastructure.cluster.x-k8s.io';
const OSM_CRD_NAME = 'openstackmachines.infrastructure.cluster.x-k8s.io';

/**
 * OpenStackMachine (infrastructure.cluster.x-k8s.io) spec — only rendered fields are typed.
 * @see https://cluster-api-openstack.sigs.k8s.io/
 */
export interface OpenStackMachineSpec {
  flavor?: string;
  flavorID?: string;
  image?: { id?: string; filter?: { name?: string } };
  sshKeyName?: string;
  providerID?: string;
  rootVolume?: { sizeGiB?: number };
}

export interface OpenStackMachineStatus {
  ready?: boolean;
  instanceID?: string;
  instanceState?: string;
  addresses?: Array<{ type?: string; address?: string }>;
  failureReason?: string;
  failureMessage?: string;
  conditions?: ClusterV1Condition[] | MetaV1Condition[];
}

export interface ClusterApiOpenStackMachine extends KubeObjectInterface {
  spec?: OpenStackMachineSpec;
  status?: OpenStackMachineStatus;
}

/**
 * KubeObject wrapper for OpenStackMachine (CAPO) resources.
 */
export class OpenStackMachine extends KubeObject<ClusterApiOpenStackMachine> {
  static readonly apiName = 'openstackmachines';
  static apiVersion = `${OSM_API_GROUP}/v1beta1`;
  static readonly crdName = OSM_CRD_NAME;
  static readonly isNamespaced = true;
  static readonly kind = 'OpenStackMachine';

  static get detailsRoute() {
    return '/cluster-api/openstackmachines/:namespace/:name';
  }

  static withApiVersion(version: string): typeof OpenStackMachine {
    const versionedClass = class extends OpenStackMachine {} as typeof OpenStackMachine;
    versionedClass.apiVersion = `${OSM_API_GROUP}/${version}`;
    return versionedClass;
  }

  get spec(): OpenStackMachineSpec | undefined {
    return this.jsonData.spec;
  }

  get status(): OpenStackMachineStatus | undefined {
    return this.jsonData.status;
  }

  get conditions(): ClusterV1Condition[] | MetaV1Condition[] | undefined {
    return this.jsonData.status?.conditions;
  }
}
