# ml/preprocess.py
"""
Preprocessing helpers for NSL-KDD NIDS project.

Provides:
- load_nsl_kdd(train_path, test_path)
- map_attack_category(label)  # maps raw attack names -> DoS/Probe/R2L/U2R/Other/normal
- build_preprocessor(categorical_cols, numeric_cols)
"""

from pathlib import Path
import pandas as pd
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer

# Column names for NSL-KDD train+ (there is an extra trailing numeric column in this version)
COL_NAMES = [
    "duration","protocol_type","service","flag","src_bytes","dst_bytes","land",
    "wrong_fragment","urgent","hot","num_failed_logins","logged_in",
    "num_compromised","root_shell","su_attempted","num_root","num_file_creations",
    "num_shells","num_access_files","num_outbound_cmds","is_host_login",
    "is_guest_login","count","srv_count","serror_rate","srv_serror_rate",
    "rerror_rate","srv_rerror_rate","same_srv_rate","diff_srv_rate",
    "srv_diff_host_rate","dst_host_count","dst_host_srv_count",
    "dst_host_same_srv_rate","dst_host_diff_srv_rate","dst_host_same_src_port_rate",
    "dst_host_srv_diff_host_rate","dst_host_serror_rate","dst_host_srv_serror_rate",
    "dst_host_rerror_rate","dst_host_srv_rerror_rate","label","difficulty"
]

# Attack name sets (common mapping)
DOS = {"back","land","neptune","pod","smurf","teardrop","apache2","udpstorm","processtable","mailbomb"}
PROBE = {"satan","ipsweep","nmap","portsweep","mscan","saint"}
R2L = {"ftp_write","guess_passwd","imap","phf","multihop","warezmaster","warezclient","sendmail","named","snmpgetattack","snmpguess","xlock","xsnoop","worm","httptunnel"}
U2R = {"buffer_overflow","loadmodule","perl","rootkit","sqlattack","xterm","ps"}

def map_attack_category(label: str) -> str:
    """Map raw NSL-KDD label to coarse category."""
    if label == "normal":
        return "normal"
    if label in DOS:
        return "DoS"
    if label in PROBE:
        return "Probe"
    if label in R2L:
        return "R2L"
    if label in U2R:
        return "U2R"
    return "Other"

def load_nsl_kdd(train_path: str, test_path: str):
    """
    Load NSL-KDD with explicit comma separator and known column names.
    Coerce numeric columns to numeric types and keep categorical as strings.
    """
    # use explicit sep=',' and header=None so pandas doesn't try to infer headers
    train = pd.read_csv(train_path, names=COL_NAMES, header=None, sep=',', engine='python')
    test = pd.read_csv(test_path, names=COL_NAMES, header=None, sep=',', engine='python')

    # Ensure categorical columns are strings
    for c in ["protocol_type", "service", "flag"]:
        train[c] = train[c].astype(str)
        test[c] = test[c].astype(str)

    # Convert numeric columns to numeric (coerce errors to NaN)
    numeric_cols = [c for c in COL_NAMES if c not in ("protocol_type", "service", "flag", "label")]
    for c in numeric_cols:
        train[c] = pd.to_numeric(train[c], errors='coerce')
        test[c] = pd.to_numeric(test[c], errors='coerce')

    # Drop difficulty column – not a real feature
    train = train.drop(columns=["difficulty"])
    test = test.drop(columns=["difficulty"])


    return train, test

def build_preprocessor(categorical_cols, numeric_cols):
    """
    Build a ColumnTransformer that one-hot encodes categorical columns
    and scales numeric columns. The OneHotEncoder uses handle_unknown='ignore'
    so inference won't break on unseen categories.
    """
    cat = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
    num = StandardScaler()
    preprocessor = ColumnTransformer([
        ("cat", cat, categorical_cols),
        ("num", num, numeric_cols)
    ], remainder="drop")
    return preprocessor
