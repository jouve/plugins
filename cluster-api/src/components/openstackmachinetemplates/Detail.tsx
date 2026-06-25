import {
  DetailsGrid,
  EmptyContent,
  Link,
  Loader,
  type NameValueTableRow,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import CustomResourceDefinition from '@kinvolk/headlamp-plugin/lib/k8s/crd';
import { Typography } from '@mui/material';
import { useMemo } from 'react';
import { useParams } from 'react-router';
import { OpenStackMachineTemplate } from '../../resources/openstackmachinetemplate';
import { useCapiApiVersion } from '../../utils/capiVersion';

type TemplateNode = { kubeObject: OpenStackMachineTemplate };

export function OpenStackMachineTemplateDetail({ node }: { node?: TemplateNode }) {
  const { name: nameParam, namespace: namespaceParam } = useParams<{
    name: string;
    namespace: string;
  }>();
  const crName = nameParam || node?.kubeObject?.metadata?.name;
  const namespace = namespaceParam || node?.kubeObject?.metadata?.namespace;
  if (!crName) return <EmptyContent color="error">Missing resource name</EmptyContent>;
  return (
    <DetailContent
      crName={crName}
      namespace={namespace}
      crdName={OpenStackMachineTemplate.crdName}
    />
  );
}

interface DetailProps {
  crName: string;
  namespace?: string;
  crdName: string;
}

function DetailContent(props: DetailProps) {
  const apiVersion = useCapiApiVersion(props.crdName, 'v1beta1');
  const Versioned = useMemo(
    () =>
      apiVersion ? OpenStackMachineTemplate.withApiVersion(apiVersion) : OpenStackMachineTemplate,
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
}: DetailProps & { Versioned: typeof OpenStackMachineTemplate }) {
  const [crd] = CustomResourceDefinition.useGet(crdName, undefined);
  const [item, itemError] = Versioned.useGet(crName, namespace ?? undefined);

  if (itemError && !item) {
    return (
      <EmptyContent color="error">
        Error loading OpenStackMachineTemplate {crName}: {itemError?.message}
      </EmptyContent>
    );
  }
  if (!item) return <Loader title="Loading OpenStackMachineTemplate details" />;

  const templateMeta = item.templateMetadata;
  const templateSpec = item.spec?.template?.spec;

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
      name: 'Flavor',
      value: item.templateFlavor ?? '-',
      hide: !item.templateFlavor,
    },
    {
      name: 'Image',
      value: templateSpec?.image?.id ?? templateSpec?.image?.filter?.name ?? '-',
      hide: !templateSpec?.image?.id && !templateSpec?.image?.filter?.name,
    },
    ...(templateMeta?.labels && Object.keys(templateMeta.labels).length
      ? [
          {
            name: 'Template Labels',
            value: (
              <Typography component="span">
                {Object.entries(templateMeta.labels)
                  .map(([k, v]) => `${k}=${v}`)
                  .join(', ')}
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
    />
  );
}
