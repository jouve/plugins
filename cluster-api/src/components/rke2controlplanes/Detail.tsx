import {
  ConditionsSection,
  DetailsGrid,
  EmptyContent,
  Link,
  Loader,
  type NameValueTableRow,
  StatusLabel,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import CustomResourceDefinition from '@kinvolk/headlamp-plugin/lib/k8s/crd';
import { useMemo } from 'react';
import { useParams } from 'react-router';
import { RKE2ControlPlane } from '../../resources/rke2controlplane';
import { useCapiApiVersion } from '../../utils/capiVersion';
import { renderReferenceLink } from '../common/util';

type RKE2ControlPlaneNode = { kubeObject: RKE2ControlPlane };

export function RKE2ControlPlaneDetail({ node }: { node?: RKE2ControlPlaneNode }) {
  const { name: nameParam, namespace: namespaceParam } = useParams<{
    name: string;
    namespace: string;
  }>();
  const crName = nameParam || node?.kubeObject?.metadata?.name;
  const namespace = namespaceParam || node?.kubeObject?.metadata?.namespace;
  if (!crName) return <EmptyContent color="error">Missing resource name</EmptyContent>;
  return (
    <RKE2ControlPlaneDetailContent
      crName={crName}
      namespace={namespace}
      crdName={RKE2ControlPlane.crdName}
    />
  );
}

interface DetailProps {
  crName: string;
  namespace?: string;
  crdName: string;
}

function RKE2ControlPlaneDetailContent(props: DetailProps) {
  const apiVersion = useCapiApiVersion(props.crdName, 'v1beta1');
  const Versioned = useMemo(
    () => (apiVersion ? RKE2ControlPlane.withApiVersion(apiVersion) : RKE2ControlPlane),
    [apiVersion]
  );
  if (!apiVersion) return <Loader title="Detecting Cluster API version" />;
  return <RKE2ControlPlaneDetailWithData {...props} Versioned={Versioned} />;
}

function RKE2ControlPlaneDetailWithData({
  crName,
  namespace,
  crdName,
  Versioned,
}: DetailProps & { Versioned: typeof RKE2ControlPlane }) {
  const [crd] = CustomResourceDefinition.useGet(crdName, undefined);
  const [item, itemError] = Versioned.useGet(crName, namespace ?? undefined);

  if (itemError && !item) {
    return (
      <EmptyContent color="error">
        Error loading RKE2ControlPlane {crName}: {itemError?.message}
      </EmptyContent>
    );
  }
  if (!item) return <Loader title="Loading RKE2ControlPlane details" />;

  const spec = item.spec;
  const status = item.status;

  const extraInfo: NameValueTableRow[] = [
    {
      name: 'Definition',
      value: (
        <Link routeName="crd" params={{ name: crdName }}>
          {crdName}
        </Link>
      ),
      hide: !crd,
    },
    {
      name: 'Cluster',
      value: item.metadata?.labels?.['cluster.x-k8s.io/cluster-name'] ?? '-',
    },
    { name: 'Version', value: spec?.version ?? status?.version ?? '-' },
    {
      name: 'Replicas',
      value: `${status?.readyReplicas ?? 0} ready / ${spec?.replicas ?? 1} desired`,
    },
    {
      name: 'Updated Replicas',
      value: status?.updatedReplicas ?? '-',
      hide: status?.updatedReplicas === undefined,
    },
    {
      name: 'Initialized',
      value: (
        <StatusLabel status={status?.initialized ? 'success' : 'warning'}>
          {status?.initialized ? 'True' : 'False'}
        </StatusLabel>
      ),
    },
    {
      name: 'Ready',
      value: (
        <StatusLabel status={status?.ready ? 'success' : 'warning'}>
          {status?.ready ? 'True' : 'False'}
        </StatusLabel>
      ),
    },
    {
      name: 'Registration Method',
      value: spec?.registrationMethod ?? '-',
      hide: !spec?.registrationMethod,
    },
    {
      name: 'Infrastructure Ref',
      value: renderReferenceLink(spec?.machineTemplate?.infrastructureRef, item.metadata?.namespace),
      hide: !spec?.machineTemplate?.infrastructureRef,
    },
  ];

  return (
    <DetailsGrid
      resourceType={Versioned}
      withEvents
      name={crName}
      namespace={namespace ?? undefined}
      extraInfo={() => extraInfo}
      extraSections={() => [
        {
          id: 'cluster-api.rke2controlplane-conditions',
          section: (
            <ConditionsSection
              resource={{
                ...item.jsonData,
                status: { ...item.jsonData.status, conditions: item.conditions },
              }}
            />
          ),
        },
      ]}
    />
  );
}
