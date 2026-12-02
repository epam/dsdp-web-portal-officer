import React, { useMemo } from 'react';
import { makeStyles, createStyles, Theme } from '@material-ui/core';
import renderMarkdown from '../utils/markdown';

const useStyles = makeStyles(({ colors, typography }: Theme) => createStyles({
  root: {
    ...typography.textRegular,
    color: colors.text.primary,
    overflow: 'auto',
    height: '100%',
    '& a': {
      color: colors.navigation.textLink.enabled.text,
    },
    '& img': {
      maxWidth: '100%',
    },
  },
}), { name: 'TextWidget' });

export interface TextWidgetProps {
  text?: string;
}

/** Text widget of a Redash dashboard: Markdown (HTML allowed) rendered with `marked` and sanitized with DOMPurify. */
export default function TextWidget({ text = '' }: Readonly<TextWidgetProps>) {
  const classes = useStyles();
  const html = useMemo(() => renderMarkdown(text), [text]);
  // eslint-disable-next-line react/no-danger
  return <div className={classes.root} dangerouslySetInnerHTML={{ __html: html }} />;
}
