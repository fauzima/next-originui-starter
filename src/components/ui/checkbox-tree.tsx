/**
 * IMPORTANT: This component was built for demo purposes only and has not been tested in production.
 * It serves as a proof of concept for a checkbox tree implementation.
 * If you're interested in collaborating to create a more robust, production-ready
 * headless component, your contributions are welcome!
 */

"use client";

import React, { useCallback, useMemo, useState } from "react";

interface CheckboxTreeProps {
  renderNode: (props: {
    children: React.ReactNode;
    isChecked: "indeterminate" | boolean;
    node: TreeNode;
    onCheckedChange: () => void;
  }) => React.ReactNode;
  tree: TreeNode;
}

interface TreeNode {
  children?: TreeNode[];
  defaultChecked?: boolean;
  id: string;
  label: string;
}

export function CheckboxTree({ renderNode, tree }: CheckboxTreeProps) {
  const { handleCheck, isChecked } = useCheckboxTree(tree);

  const renderTreeNode = (node: TreeNode): React.ReactNode => {
    const children = node.children?.map(renderTreeNode);

    return renderNode({
      children,
      isChecked: isChecked(node),
      node,
      onCheckedChange: () => {
        handleCheck(node);
      },
    });
  };

  return renderTreeNode(tree);
}

function useCheckboxTree(initialTree: TreeNode) {
  const initialCheckedNodes = useMemo(() => {
    const checkedSet = new Set<string>();
    const initializeCheckedNodes = (node: TreeNode) => {
      if (node.defaultChecked) {
        checkedSet.add(node.id);
      }
      node.children?.forEach(initializeCheckedNodes);
    };
    initializeCheckedNodes(initialTree);
    return checkedSet;
  }, [initialTree]);

  const [checkedNodes, setCheckedNodes] = useState<Set<string>>(initialCheckedNodes);

  const isChecked = useCallback(
    (node: TreeNode): "indeterminate" | boolean => {
      if (!node.children) {
        return checkedNodes.has(node.id);
      }

      const childrenChecked = node.children.map((child) => isChecked(child));
      if (childrenChecked.every((status) => status === true)) {
        return true;
      }
      if (childrenChecked.some((status) => status === true || status === "indeterminate")) {
        return "indeterminate";
      }
      return false;
    },
    [checkedNodes],
  );

  const handleCheck = useCallback(
    (node: TreeNode) => {
      const newCheckedNodes = new Set(checkedNodes);

      const toggleNode = (n: TreeNode, check: boolean) => {
        if (check) {
          newCheckedNodes.add(n.id);
        } else {
          newCheckedNodes.delete(n.id);
        }
        n.children?.forEach((child) => {
          toggleNode(child, check);
        });
      };

      const currentStatus = isChecked(node);
      const newCheck = currentStatus !== true;

      toggleNode(node, newCheck);
      setCheckedNodes(newCheckedNodes);
    },
    [checkedNodes, isChecked],
  );

  return { handleCheck, isChecked };
}
