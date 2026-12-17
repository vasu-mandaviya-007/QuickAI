import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
    page: { padding: 40, fontFamily: 'Helvetica' },
    paragraph: { fontSize: 12, marginBottom: 12, lineHeight: 1.5, textAlign: 'justify' },
    heading2: { fontSize: 18, marginTop: 20, marginBottom: 10, fontWeight: 'bold', fontFamily: 'Helvetica-Bold' },
    heading3: { fontSize: 14, marginTop: 15, marginBottom: 10, fontWeight: 'bold', fontFamily: 'Helvetica-Bold' },
    bulletPoint: { flexDirection: 'row', marginBottom: 6 },
    bullet: { width: 15, fontSize: 12 },
    bulletText: { flex: 1, fontSize: 12, lineHeight: 1.5 },
});

// Helper to parse inline bold text (**text**)
const renderInlineText = (text) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, index) => {
        // Every odd index in the split array represents the text that was wrapped in **
        if (index % 2 === 1) {
            return <Text key={index} style={{ fontFamily: 'Helvetica-Bold' }}>{part}</Text>;
        }
        return <Text key={index}>{part}</Text>;
    });
};

// Main function to map Markdown-style text to PDF components
const renderDynamicContent = (contentString) => {
    if (!contentString) return null;

    // Split the content by double line breaks to separate paragraphs and blocks
    const blocks = contentString.split('\n\n');

    return blocks.map((block, index) => {
        // 1. Handle H2 Headings (##)
        if (block.startsWith('## ')) {
            return <Text key={index} style={styles.heading2}>{block.replace('## ', '')}</Text>;
        }

        // 2. Handle H3 Headings (###)
        if (block.startsWith('### ')) {
            return <Text key={index} style={styles.heading3}>{block.replace('### ', '')}</Text>;
        }

        // 3. Handle Bullet Points (*)
        if (block.startsWith('* ')) {
            // Split the block by single line breaks to get individual list items
            const listItems = block.split('\n');
            return (
                <View key={index}>
                    {listItems.map((item, i) => (
                        <View style={styles.bulletPoint} key={i}>
                            <Text style={styles.bullet}>•</Text>
                            <Text style={styles.bulletText}>{renderInlineText(item.replace('* ', '').trim())}</Text>
                        </View>
                    ))}
                </View>
            );
        }

        // 4. Default to standard Paragraph
        return (
            <Text key={index} style={styles.paragraph}>
                {renderInlineText(block.trim())}
            </Text>
        );
    });
};

// The Component now accepts `dynamicContent` as a prop
const ArticlePDF = ({ dynamicContent }) => (
    <Document>
        <Page size="A4" style={styles.page}>
            {renderDynamicContent(dynamicContent)}
        </Page>
    </Document>
);

export default ArticlePDF;