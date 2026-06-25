import { StatusLabel } from '@kinvolk/headlamp-plugin/lib/components/common';
import { GraphNode } from '@kinvolk/headlamp-plugin/lib/components/resourceMap/graph/graphModel';
import { Box } from '@mui/system';
import { OpenStackClusterTemplate } from '../../resources/openstackclustertemplate';

/**
 * Renders a brief "glance" summary for an OpenStackClusterTemplate on the map.
 * Displays a count of template labels.
 *
 * @param props - Component properties.
 * @param props.node - The map node containing the resource.
 */
export function OpenStackClusterTemplateGlance({ node }: { node: GraphNode }) {
  const kubeObject = node?.kubeObject;
  if (!kubeObject || kubeObject.kind !== OpenStackClusterTemplate.kind || !kubeObject.jsonData) {
    return null;
  }

  const tpl = kubeObject as OpenStackClusterTemplate;
  const labelCount = tpl.templateMetadata?.labels
    ? Object.keys(tpl.templateMetadata.labels).length
    : 0;

  return (
    <Box
      display="flex"
      gap={1}
      alignItems="center"
      mt={2}
      flexWrap="wrap"
      key="openstackclustertpl-glance"
    >
      <StatusLabel status="">Template</StatusLabel>
      {labelCount > 0 && <StatusLabel status="">{`Labels: ${labelCount}`}</StatusLabel>}
    </Box>
  );
}
