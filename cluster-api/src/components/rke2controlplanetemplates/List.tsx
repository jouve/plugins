import { Loader, ResourceListView } from '@kinvolk/headlamp-plugin/lib/components/common';
import { useMemo } from 'react';
import { RKE2ControlPlaneTemplate } from '../../resources/rke2controlplanetemplate';
import { useCapiApiVersion } from '../../utils/capiVersion';

interface ListWithDataProps {
  TemplateClass: typeof RKE2ControlPlaneTemplate;
}

function RKE2ControlPlaneTemplatesListWithData({ TemplateClass }: ListWithDataProps) {
  return (
    <ResourceListView
      title="RKE2 Control Plane Templates"
      resourceClass={TemplateClass}
      columns={[
        'name',
        'namespace',
        {
          id: 'version',
          label: 'Version',
          getValue: item => item.templateVersion ?? '-',
        },
        'age',
      ]}
    />
  );
}

export function RKE2ControlPlaneTemplatesList() {
  const version = useCapiApiVersion(RKE2ControlPlaneTemplate.crdName, 'v1beta1');
  const Versioned = useMemo(
    () => (version ? RKE2ControlPlaneTemplate.withApiVersion(version) : RKE2ControlPlaneTemplate),
    [version]
  );
  if (!version) return <Loader title="Detecting Cluster API version" />;
  return <RKE2ControlPlaneTemplatesListWithData TemplateClass={Versioned} />;
}
