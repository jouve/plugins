import { StatusLabel } from '@kinvolk/headlamp-plugin/lib/components/common';
import { GraphNode } from '@kinvolk/headlamp-plugin/lib/components/resourceMap/graph/graphModel';
import { Box } from '@mui/system';
import { getCondition } from '../../resources/common';
import { RKE2ControlPlane } from '../../resources/rke2controlplane';
import { getPhaseStatus } from '../common/util';

/**
 * Renders a brief "glance" summary for an RKE2ControlPlane on the map.
 * Displays cluster, version, initialization, replica readiness, and the Ready/Available condition.
 *
 * @param props - Component properties.
 * @param props.node - The map node containing the resource.
 */
export function RKE2ControlPlaneGlance({ node }: { node: GraphNode }) {
  const kubeObject = node?.kubeObject;
  if (!kubeObject || kubeObject.kind !== RKE2ControlPlane.kind || !kubeObject.jsonData) {
    return null;
  }

  const rcp = kubeObject as RKE2ControlPlane;
  const spec = rcp.spec ?? {};
  const status = rcp.status ?? {};

  const clusterName = rcp.metadata?.labels?.['cluster.x-k8s.io/cluster-name'];
  const desired = spec.replicas ?? 1;
  const ready = status.readyReplicas ?? 0;
  const version = spec.version ?? status.version ?? null;
  const initialized = status.initialized;

  const readyCondition =
    getCondition(rcp.conditions, 'Available') ?? getCondition(rcp.conditions, 'Ready');
  const isReady = readyCondition?.status === 'True';

  const phaseLabel =
    ready === desired && ready > 0 ? 'Running' : ready < desired ? 'Provisioning' : 'Unknown';

  return (
    <Box display="flex" gap={1} alignItems="center" mt={2} flexWrap="wrap" key="rke2cp-glance">
      {clusterName && <StatusLabel status="">{`Cluster: ${clusterName}`}</StatusLabel>}
      {version && <StatusLabel status="">{`${version}`}</StatusLabel>}
      {initialized !== undefined && (
        <StatusLabel status={initialized ? 'success' : 'warning'}>
          {initialized ? 'Initialized' : 'Not Initialized'}
        </StatusLabel>
      )}
      <StatusLabel status={getPhaseStatus(phaseLabel)}>
        {`Replicas: ${ready}/${desired}`}
      </StatusLabel>
      {readyCondition && (
        <StatusLabel status={isReady ? 'success' : 'error'}>
          {isReady ? 'Ready' : 'Not Ready'}
        </StatusLabel>
      )}
    </Box>
  );
}
