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
import { Typography } from '@mui/material';
import { useMemo } from 'react';
import { useParams } from 'react-router';
import { OpenStackCluster } from '../../resources/openstackcluster';
import { useCapiApiVersion } from '../../utils/capiVersion';

type OpenStackClusterNode = { kubeObject: OpenStackCluster };

export function OpenStackClusterDetail({ node }: { node?: OpenStackClusterNode }) {
  const { name: nameParam, namespace: namespaceParam } = useParams<{
    name: string;
    namespace: string;
  }>();
  const crName = nameParam || node?.kubeObject?.metadata?.name;
  const namespace = namespaceParam || node?.kubeObject?.metadata?.namespace;
  if (!crName) return <EmptyContent color="error">Missing resource name</EmptyContent>;
  return <DetailContent crName={crName} namespace={namespace} crdName={OpenStackCluster.crdName} />;
}

interface DetailProps {
  crName: string;
  namespace?: string;
  crdName: string;
}

function DetailContent(props: DetailProps) {
  const apiVersion = useCapiApiVersion(props.crdName, 'v1beta1');
  const Versioned = useMemo(
    () => (apiVersion ? OpenStackCluster.withApiVersion(apiVersion) : OpenStackCluster),
    [apiVersion]
  );
  if (!apiVersion) return <Loader title="Detecting Cluster API version" />;
  return <DetailWithData {...props} Versioned={Versioned} />;
}

function DetailWithData({
  crName,
  namespace,
  crdName,
  Versioned,
}: DetailProps & { Versioned: typeof OpenStackCluster }) {
  const [crd] = CustomResourceDefinition.useGet(crdName, undefined);
  const [item, itemError] = Versioned.useGet(crName, namespace ?? undefined);

  if (itemError && !item) {
    return (
      <EmptyContent color="error">
        Error loading OpenStackCluster {crName}: {itemError?.message}
      </EmptyContent>
    );
  }
  if (!item) return <Loader title="Loading OpenStackCluster details" />;

  const spec = item.spec;
  const status = item.status;
  const ep = spec?.controlPlaneEndpoint;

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
    {
      name: 'Ready',
      value: (
        <StatusLabel status={status?.ready ? 'success' : 'warning'}>
          {status?.ready ? 'True' : 'False'}
        </StatusLabel>
      ),
    },
    {
      name: 'Control Plane Endpoint',
      value: ep?.host ? (ep.port !== undefined ? `${ep.host}:${ep.port}` : ep.host) : '-',
      hide: !ep?.host,
    },
    {
      name: 'Cloud Name',
      value: spec?.identityRef?.cloudName ?? '-',
      hide: !spec?.identityRef?.cloudName,
    },
    {
      name: 'Identity Ref Secret',
      value: spec?.identityRef?.name ? (
        <Link
          routeName="secret"
          params={{ namespace: item.metadata?.namespace ?? '', name: spec.identityRef.name }}
        >
          {spec.identityRef.name}
        </Link>
      ) : (
        '-'
      ),
      hide: !spec?.identityRef?.name,
    },
    ...(status?.failureReason
      ? [
          {
            name: 'Failure Reason',
            value: <StatusLabel status="error">{status.failureReason}</StatusLabel>,
          },
        ]
      : []),
    ...(status?.failureMessage
      ? [
          {
            name: 'Failure Message',
            value: (
              <Typography component="span" sx={{ color: 'error.main' }}>
                {status.failureMessage}
              </Typography>
            ),
          },
        ]
      : []),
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
          id: 'cluster-api.openstackcluster-conditions',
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
