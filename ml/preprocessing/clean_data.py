import pandas as pd

def clean_aptitude(path):
    df = pd.read_csv(path)
    # basic cleaning placeholder
    df = df.drop_duplicates()
    return df

if __name__ == '__main__':
    df = clean_aptitude('../data/aptitude.csv')
    print(df.head())
