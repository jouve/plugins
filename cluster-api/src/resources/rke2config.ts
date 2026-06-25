import { KubeObject, KubeObjectInterface } from '@kinvolk/headlamp-plugin/lib/k8s/cluster';
import { ClusterV1Condition, MetaV1Condition } from './common';

const RKE2CONFIG_API_GROUP = 'bootstrap.cluster.x-k8s.io';
const RKE2CONFIG_CRD_NAME = 'rke2configs.bootstrap.cluster.x-k8s.io';

/**
 * RKE2Config (bootstrap.cluster.x-k8s.io) spec — only the fields rendered by the plugin are typed.
 * @see https://github.com/rancher/cluster-api-provider-rke2
 */
export interface RKE2ConfigSpec {
  preRKE2Commands?: string[];
  postRKE2Commands?: string[];
  files?: Array<{ path: string; owner?: string; permissions?: string }>;
  agentConfig?: { version?: string; nodeName?: string };
}

export interface RKE2ConfigStatus {
  ready?: boolean;
  dataSecretName?: string;
  observedGeneration?: number;
  conditions?: ClusterV1Condition[] | MetaV1Condition[];
}

export interface ClusterApiRKE2Config extends KubeObjectInterface {
  spec?: RKE2ConfigSpec;
  status?: RKE2ConfigStatus;
}

/**
 * KubeObject wrapper for RKE2Config bootstrap resources.
 */
export class RKE2Config extends KubeObject<ClusterApiRKE2Config> {
  static readonly apiName = 'rke2configs';
  static apiVersion = `${RKE2CONFIG_API_GROUP}/v1beta1`;
  static readonly crdName = RKE2CONFIG_CRD_NAME;
  static readonly isNamespaced = true;
  static readonly kind = 'RKE2Config';

  static get detailsRoute() {
    return '/cluster-api/rke2configs/:namespace/:name';
  }

  static withApiVersion(version: string): typeof RKE2Config {
    const versionedClass = class extends RKE2Config {} as typeof RKE2Config;
    versionedClass.apiVersion = `${RKE2CONFIG_API_GROUP}/${version}`;
    return versionedClass;
  }

  get spec(): RKE2ConfigSpec | undefined {
    return this.jsonData.spec;
  }

  get status(): RKE2ConfigStatus | undefined {
    return this.jsonData.status;
  }

  get conditions(): ClusterV1Condition[] | MetaV1Condition[] | undefined {
    return this.jsonData.status?.conditions;
  }
}
