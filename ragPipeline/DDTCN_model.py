import torch.nn as nn

class DDTCN(nn.Module):
    def __init__(self, input_dim, num_classes):
        super().__init__()

        self.conv1 = nn.Conv1d(1, 64, 3, padding=1, dilation=1)
        self.conv2 = nn.Conv1d(64, 128, 3, padding=2, dilation=2)

        self.relu = nn.ReLU()
        self.fc = nn.Linear(128, num_classes)

    def forward(self, x):
        x = x.unsqueeze(1)

        x = self.relu(self.conv1(x))
        x = self.relu(self.conv2(x))

        x = x.mean(dim=2)
        return self.fc(x)