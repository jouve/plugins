import { KubeObject, KubeObjectInterface } from '@kinvolk/headlamp-plugin/lib/k8s/cluster';
import { ClusterV1Condition, KubeReference, MetaV1Condition } from './common';

const RKE2CP_API_GROUP = 'controlplane.cluster.x-k8s.io';
const RKE2CP_CRD_NAME = 'rke2controlplanes.controlplane.cluster.x-k8s.io';

/**
 * RKE2ControlPlane (controlplane.cluster.x-k8s.io) spec — only rendered fields are typed.
 * @see https://github.com/rancher/cluster-api-provider-rke2
 */
export interface RKE2ControlPlaneSpec {
  replicas?: number;
  version?: string;
  registrationMethod?: string;
  machineTemplate?: {
    infrastructureRef?: KubeReference;
    nodeDrainTimeout?: string;
  };
}

export interface RKE2ControlPlaneStatus {
  ready?: boolean;
  initialized?: boolean;
  replicas?: number;
  readyReplicas?: number;
  updatedReplicas?: number;
  unavailableReplicas?: number;
  version?: string;
  conditions?: ClusterV1Condition[] | MetaV1Condition[];
}

export interface ClusterApiRKE2ControlPlane extends KubeObjectInterface {
  spec?: RKE2ControlPlaneSpec;
  status?: RKE2ControlPlaneStatus;
}

/**
 * KubeObject wrapper for RKE2ControlPlane resources.
 */
export class RKE2ControlPlane extends KubeObject<ClusterApiRKE2ControlPlane> {
  static readonly apiName = 'rke2controlplanes';
  static apiVersion = `${RKE2CP_API_GROUP}/v1beta1`;
  static readonly crdName = RKE2CP_CRD_NAME;
  static readonly isNamespaced = true;
  static readonly kind = 'RKE2ControlPlane';

  static get detailsRoute() {
    return '/cluster-api/rke2controlplanes/:namespace/:name';
  }

  static withApiVersion(version: string): typeof RKE2ControlPlane {
    const versionedClass = class extends RKE2ControlPlane {} as typeof RKE2ControlPlane;
    versionedClass.apiVersion = `${RKE2CP_API_GROUP}/${version}`;
    return versionedClass;
  }

  get spec(): RKE2ControlPlaneSpec | undefined {
    return this.jsonData.spec;
  }

  get status(): RKE2ControlPlaneStatus | undefined {
    return this.jsonData.status;
  }

  get conditions(): ClusterV1Condition[] | MetaV1Condition[] | undefined {
    return this.jsonData.status?.conditions;
  }

  static get isScalable() {
    return true;
  }
}
