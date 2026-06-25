import {
  Link,
  Loader,
  ResourceListView,
  StatusLabel,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import { useMemo } from 'react';
import { RKE2ControlPlane } from '../../resources/rke2controlplane';
import { useCapiApiVersion } from '../../utils/capiVersion';

interface ListWithDataProps {
  RKE2ControlPlaneClass: typeof RKE2ControlPlane;
}

function RKE2ControlPlanesListWithData({ RKE2ControlPlaneClass }: ListWithDataProps) {
  return (
    <ResourceListView
      title="RKE2 Control Planes"
      resourceClass={RKE2ControlPlaneClass}
      columns={[
        'name',
        'namespace',
        {
          id: 'cluster',
          label: 'Cluster',
          getValue: item => item.metadata?.labels?.['cluster.x-k8s.io/cluster-name'] ?? '-',
          render: item => {
            const name = item.metadata?.labels?.['cluster.x-k8s.io/cluster-name'];
            if (!name) return <>—</>;
            return (
              <Link routeName="capicluster" params={{ name, namespace: item.metadata?.namespace }}>
                {name}
              </Link>
            );
          },
        },
        {
          id: 'initialized',
          label: 'Initialized',
          getValue: item => (item.status?.initialized ? 1 : 0),
          render: item => (
            <StatusLabel status={item.status?.initialized ? 'success' : 'warning'}>
              {item.status?.initialized ? 'True' : 'False'}
            </StatusLabel>
          ),
        },
        {
          id: 'ready',
          label: 'Ready',
          getValue: item => `${item.status?.readyReplicas ?? 0}/${item.spec?.replicas ?? 1}`,
          render: item => {
            const ready = item.status?.readyReplicas ?? 0;
            const desired = item.spec?.replicas ?? 1;
            const ok = ready === desired && desired > 0;
            return (
              <StatusLabel status={ok ? 'success' : 'warning'}>
                {ready}/{desired}
              </StatusLabel>
            );
          },
        },
        {
          id: 'version',
          label: 'Version',
          getValue: item => item.spec?.version ?? '-',
        },
        'age',
      ]}
    />
  );
}

export function RKE2ControlPlanesList() {
  const version = useCapiApiVersion(RKE2ControlPlane.crdName, 'v1beta1');
  const Versioned = useMemo(
    () => (version ? RKE2ControlPlane.withApiVersion(version) : RKE2ControlPlane),
    [version]
  );
  if (!version) return <Loader title="Detecting Cluster API version" />;
  return <RKE2ControlPlanesListWithData RKE2ControlPlaneClass={Versioned} />;
}
