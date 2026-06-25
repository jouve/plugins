import { StatusLabel } from '@kinvolk/headlamp-plugin/lib/components/common';
import { GraphNode } from '@kinvolk/headlamp-plugin/lib/components/resourceMap/graph/graphModel';
import { Box } from '@mui/system';
import { OpenStackCluster } from '../../resources/openstackcluster';

/**
 * Renders a brief "glance" summary for an OpenStackCluster on the map.
 * Displays cluster, readiness, control-plane endpoint, and any failure reason.
 *
 * @param props - Component properties.
 * @param props.node - The map node containing the resource.
 */
export function OpenStackClusterGlance({ node }: { node: GraphNode }) {
  const kubeObject = node?.kubeObject;
  if (!kubeObject || kubeObject.kind !== OpenStackCluster.kind || !kubeObject.jsonData) {
    return null;
  }

  const osc = kubeObject as OpenStackCluster;
  const spec = osc.spec ?? {};
  const status = osc.status ?? {};

  const clusterName = osc.metadata?.labels?.['cluster.x-k8s.io/cluster-name'];
  const ep = spec.controlPlaneEndpoint;
  const endpoint = ep?.host ? `${ep.host}:${ep.port ?? ''}` : null;

  return (
    <Box
      display="flex"
      gap={1}
      alignItems="center"
      mt={2}
      flexWrap="wrap"
      key="openstackcluster-glance"
    >
      {clusterName && <StatusLabel status="">{`Cluster: ${clusterName}`}</StatusLabel>}
      <StatusLabel status={status.ready ? 'success' : 'warning'}>
        {status.ready ? 'Ready' : 'Not Ready'}
      </StatusLabel>
      {endpoint && <StatusLabel status="">{`Endpoint: ${endpoint}`}</StatusLabel>}
      {status.failureReason && <StatusLabel status="error">{status.failureReason}</StatusLabel>}
    </Box>
  );
}
