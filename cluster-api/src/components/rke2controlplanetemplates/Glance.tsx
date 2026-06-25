import { StatusLabel } from '@kinvolk/headlamp-plugin/lib/components/common';
import { GraphNode } from '@kinvolk/headlamp-plugin/lib/components/resourceMap/graph/graphModel';
import { Box } from '@mui/system';
import { RKE2ControlPlaneTemplate } from '../../resources/rke2controlplanetemplate';

/**
 * Renders a brief "glance" summary for an RKE2ControlPlaneTemplate on the map.
 * Displays the template version and a count of template labels.
 *
 * @param props - Component properties.
 * @param props.node - The map node containing the resource.
 */
export function RKE2ControlPlaneTemplateGlance({ node }: { node: GraphNode }) {
  const kubeObject = node?.kubeObject;
  if (!kubeObject || kubeObject.kind !== RKE2ControlPlaneTemplate.kind || !kubeObject.jsonData) {
    return null;
  }

  const tpl = kubeObject as RKE2ControlPlaneTemplate;
  const version = tpl.templateVersion;
  const labelCount = tpl.templateMetadata?.labels
    ? Object.keys(tpl.templateMetadata.labels).length
    : 0;

  return (
    <Box display="flex" gap={1} alignItems="center" mt={2} flexWrap="wrap" key="rke2cpt-glance">
      <StatusLabel status="">Template</StatusLabel>
      {version && <StatusLabel status="">{`${version}`}</StatusLabel>}
      {labelCount > 0 && <StatusLabel status="">{`Labels: ${labelCount}`}</StatusLabel>}
    </Box>
  );
}
